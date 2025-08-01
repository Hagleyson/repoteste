import "server-only";

import HmacSHA256 from "crypto-js/hmac-sha256";
import Base64 from "crypto-js/enc-base64";

import {
	AdminUpdateUserAttributesCommand,
	AuthFlowType,
	CognitoIdentityProviderClient,
	ConfirmForgotPasswordCommand,
	ConfirmSignUpCommand,
	ForgotPasswordCommand,
	GlobalSignOutCommand,
	InitiateAuthCommand,
	SignUpCommand,
	AdminGetUserCommand,
	AdminConfirmSignUpCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import { ServiceException } from "@smithy/smithy-client";
import { fromEnv } from "@aws-sdk/credential-provider-env";
import { createRemoteJWKSet, JWTPayload, jwtVerify } from "jose";

type CognitoErrorType =
	| "invalid_credentials"
	| "user_not_confirmed"
	| "unknown_error"
	| "user_already_exists"
	| "invalid_password_requirements"
	| "invalid_confirmation_code"
	| "user_not_found";

export interface SignInResponse {
	accessToken: string;
	refreshToken: string;
	idToken: string;
	expiresIn: number;
}

export class CognitoException extends Error {
	type: CognitoErrorType;

	constructor(type: CognitoErrorType) {
		super("CognitoException");
		this.type = type;
	}
}

const cognitoClient = new CognitoIdentityProviderClient({
	region: process.env.AWS_REGION,
	credentials: fromEnv(),
});

function calculateSecretHash(username: string) {
	const secret = process.env.COGNITO_APP_CLIENT_SECRET!;
	const clientId = process.env.COGNITO_APP_CLIENT_ID!;

	const hmac = HmacSHA256(username + clientId, secret);
	return Base64.stringify(hmac);
}

export async function cognitoSignIn(
	email: string,
	password: string
): Promise<SignInResponse> {
	const params = {
		AuthFlow: AuthFlowType.USER_PASSWORD_AUTH,
		ClientId: process.env.COGNITO_APP_CLIENT_ID,
		AuthParameters: {
			USERNAME: email,
			PASSWORD: password,
			SECRET_HASH: calculateSecretHash(email),
		},
	};

	try {
		const command = new InitiateAuthCommand(params);
		const response = await cognitoClient.send(command);

		return {
			accessToken: response.AuthenticationResult!.AccessToken!,
			refreshToken: response.AuthenticationResult!.RefreshToken!,
			idToken: response.AuthenticationResult!.IdToken!,
			expiresIn: response.AuthenticationResult!.ExpiresIn!,
		};
	} catch (error) {
		console.log("Error signing in:", error);
		if (error instanceof ServiceException) {
			switch (error.name) {
				case "UserNotFoundException":
				case "NotAuthorizedException":
					throw new CognitoException("invalid_credentials");

				case "UserNotConfirmedException":
					throw new CognitoException("invalid_credentials");

				default:
					throw new CognitoException("unknown_error");
			}
		} else {
			throw new CognitoException("unknown_error");
		}
	}
}

export async function cognitoSignUp(
	email: string,
	password: string,
	name: string,
	phone?: string
) {
	const params = {
		ClientId: process.env.COGNITO_APP_CLIENT_ID,
		Username: email,
		Password: password,
		SecretHash: calculateSecretHash(email),
		UserAttributes: [
			{ Name: "name", Value: name },
			{ Name: "email", Value: email },
			{ Name: "custom:has_access", Value: "false" },
			{
				Name: "custom:has_access",
				Value: "true",
			},
			...(phone ? [{ Name: "phone_number", Value: phone }] : []),
		],
	};

	try {
		const command = new SignUpCommand(params);
		await cognitoClient.send(command);
	} catch (error) {
		if (error instanceof ServiceException) {
			switch (error.name) {
				case "UsernameExistsException":
					throw new CognitoException("user_already_exists");
				case "InvalidPasswordException":
					throw new CognitoException("invalid_password_requirements");
				default:
					throw new CognitoException("unknown_error");
			}
		} else {
			throw new CognitoException("unknown_error");
		}
	}
}

export async function cognitoConfirm(email: string, confirmationCode: string) {
	const params = {
		ClientId: process.env.COGNITO_APP_CLIENT_ID,
		Username: email,
		ConfirmationCode: confirmationCode,
		SecretHash: calculateSecretHash(email),
	};

	try {
		const command = new ConfirmSignUpCommand(params);
		await cognitoClient.send(command);
	} catch (error) {
		if (error instanceof ServiceException) {
			switch (error.name) {
				case "CodeMismatchException":
				case "ExpiredCodeException":
					throw new CognitoException("invalid_confirmation_code");
				default:
					throw new CognitoException("unknown_error");
			}
		} else {
			throw new CognitoException("unknown_error");
		}
	}
}

export async function cognitoLogout(accessToken: string) {
	try {
		const params = {
			AccessToken: accessToken,
		};

		const command = new GlobalSignOutCommand(params);
		await cognitoClient.send(command);
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
	} catch (_) {
		throw new CognitoException("unknown_error");
	}
}

export async function cognitoRefreshToken(
	refreshToken: string,
	userId: string
) {
	const params = {
		ClientId: process.env.COGNITO_APP_CLIENT_ID,
		AuthFlow: AuthFlowType.REFRESH_TOKEN_AUTH,
		AuthParameters: {
			REFRESH_TOKEN: refreshToken,
			SECRET_HASH: calculateSecretHash(userId),
		},
	};

	try {
		const command = new InitiateAuthCommand(params);
		const response = await cognitoClient.send(command);

		return {
			accessToken: response.AuthenticationResult!.AccessToken!,
			idToken: response.AuthenticationResult!.IdToken!,
			expiresIn: response.AuthenticationResult!.ExpiresIn!,
		};
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
	} catch (error) {
		throw new CognitoException("unknown_error");
	}
}

export interface AuthenticatedUserData {
	id: string;
	email: string;
	name: string;
	phone?: string;
	hasAccess: boolean;
}

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJWKS() {
	if (!jwks) {
		const awsRegion = process.env.AWS_REGION;
		const userPoolId = process.env.COGNITO_USER_POOL_ID;
		const JWKS_URL = `https://cognito-idp.${awsRegion}.amazonaws.com/${userPoolId}/.well-known/jwks.json`;
		jwks = createRemoteJWKSet(new URL(JWKS_URL));
	}
	return jwks;
}

export async function validateCognitoToken(token: string): Promise<JWTPayload> {
	const remoteJWKSet = getJWKS();
	const { payload } = await jwtVerify(token, remoteJWKSet).catch((error) => {
		console.error(error);
		throw new CognitoException("unknown_error");
	});
	return payload;
}

export async function cognitoGetUserInfo(
	accessToken: string,
	idToken: string
): Promise<AuthenticatedUserData> {
	const decodedAccessToken = await validateCognitoToken(accessToken);
	const decodedIdToken = await validateCognitoToken(idToken);
	console.log("decodedIdToken", decodedIdToken);

	return {
		id: decodedAccessToken.sub!,
		email: decodedIdToken["email"]! as string,
		name: decodedIdToken["name"]! as string,
		phone: decodedIdToken["phone_number"] as string | undefined,
		hasAccess: decodedIdToken["custom:has_access"] === "true",
	};
}

export async function cognitoStartPasswordRecovery(email: string) {
	const params = {
		ClientId: process.env.COGNITO_APP_CLIENT_ID,
		Username: email,
		SecretHash: calculateSecretHash(email),
	};

	try {
		const command = new ForgotPasswordCommand(params);
		await cognitoClient.send(command);
	} catch (error) {
		if (error instanceof ServiceException) {
			switch (error.name) {
				case "UserNotFoundException":
					throw new CognitoException("user_not_found");
				default:
					throw new CognitoException("unknown_error");
			}
		} else {
			throw new CognitoException("unknown_error");
		}
	}
}

export async function cognitoConfirmPasswordRecovery(
	email: string,
	confirmationCode: string,
	password: string
) {
	const params = {
		ClientId: process.env.COGNITO_APP_CLIENT_ID,
		SecretHash: calculateSecretHash(email),
		Username: email,
		ConfirmationCode: confirmationCode,
		Password: password,
	};

	try {
		const command = new ConfirmForgotPasswordCommand(params);
		await cognitoClient.send(command);
	} catch (error) {
		if (error instanceof ServiceException) {
			switch (error.name) {
				case "CodeMismatchException":
					throw new CognitoException("invalid_confirmation_code");
				default:
					throw new CognitoException("unknown_error");
			}
		} else {
			throw new CognitoException("unknown_error");
		}
	}
}

export interface UserAttributes {
	name?: string;
	email?: string;
	phone_number?: string;
	[key: string]: string | undefined;
}

export async function cognitoGetUserAttributes(
	email: string
): Promise<UserAttributes> {
	const params = {
		UserPoolId: process.env.COGNITO_USER_POOL_ID,
		Username: email,
	};

	try {
		const command = new AdminGetUserCommand(params);
		const response = await cognitoClient.send(command);

		const attributes: UserAttributes = {};

		response.UserAttributes?.forEach((attr) => {
			if (attr.Name && attr.Value) {
				attributes[attr.Name] = attr.Value;
			}
		});

		return attributes;
	} catch (error) {
		console.error("Erro ao obter atributos do usuário:", error);
		return {};
	}
}

export async function cognitoAdminConfirmSignUp(email: string) {
	const params = {
		UserPoolId: process.env.COGNITO_USER_POOL_ID,
		Username: email,
	};

	try {
		console.log(
			`Tentando confirmar administrativamente o usuário: ${email}`
		);
		console.log(
			`UserPoolId: ${process.env.COGNITO_USER_POOL_ID?.substring(0, 10)}...`
		);

		const command = new AdminConfirmSignUpCommand(params);
		await cognitoClient.send(command);

		console.log(
			`✅ Usuário ${email} confirmado automaticamente pelo admin`
		);
		return true;
	} catch (error) {
		if (error instanceof ServiceException) {
			console.error(
				`❌ Erro do AWS Cognito ao confirmar usuário: ${error.name} - ${error.message}`
			);

			// Verificar permissões ou problemas específicos
			if (error.name === "NotAuthorizedException") {
				console.error(
					"ERRO DE PERMISSÃO: O IAM role não tem permissão para AdminConfirmSignUp."
				);
				console.error(
					"Adicione 'cognito-idp:AdminConfirmSignUp' nas permissões do IAM role."
				);
			}
		} else {
			console.error(
				`❌ Erro desconhecido ao confirmar usuário: ${error}`
			);
		}
		return false;
	}
}

export async function cognitoUpdateUserAccess(
	email: string,
	hasAccess: boolean
): Promise<void> {
	try {
		const command = new AdminUpdateUserAttributesCommand({
			UserPoolId: process.env.COGNITO_USER_POOL_ID,
			Username: email,
			UserAttributes: [
				{
					Name: "custom:has_access",
					Value: hasAccess.toString(),
				},
			],
		});

		await cognitoClient.send(command);
	} catch (error) {
		console.error("Erro ao atualizar acesso do usuário:", error);
		throw error;
	}
}

export async function cognitoGetUserAccess(email: string): Promise<boolean> {
	try {
		const command = new AdminGetUserCommand({
			UserPoolId: process.env.COGNITO_USER_POOL_ID,
			Username: email,
		});

		const response = await cognitoClient.send(command);
		const hasAccess = response.UserAttributes?.find(
			(attr) => attr.Name === "custom:has_access"
		)?.Value;

		return hasAccess === "true";
	} catch (error) {
		console.error("Erro ao verificar acesso do usuário:", error);
		return false;
	}
}

