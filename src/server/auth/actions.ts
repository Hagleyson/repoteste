"use server";

export type AuthActionState<Input, Output, Error> = void | {
	input?: Input;
	output?: Output;
	error?: Error;
} | null
