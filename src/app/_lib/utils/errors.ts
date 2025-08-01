export type ErrorType =
	| "invalid_input"
	| "invalid_credentials"
	| "unknown_error"
	| "already_exists"
	| "not_found";

interface ErrorDetail {
	message: string;
	context?: string;
}

export interface ActionErrorResponse {
	type: ErrorType;
	details: ErrorDetail[];
}

export const buildActionErrorResponse = (errorType: ErrorType, details: ErrorDetail[]): ActionErrorResponse => {
	return {
		type: errorType,
		details: details,
	};
};
