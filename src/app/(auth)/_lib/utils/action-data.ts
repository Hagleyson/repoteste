import { z, ZodType } from "zod";

export type ActionPayload<T> = {
	[K in keyof T]?: T[K]; // Usa o tipo original inferido para cada chave
};

export interface ActionErrors<T> {
	formErrors?: string[];
	fieldErrors?: { [K in keyof T]?: string[] };
}

export type ActionData<
	T extends ZodType,
	K extends keyof z.infer<T> = never,
	E extends keyof z.infer<T> = never
> = {
	payload?: ActionPayload<Omit<z.infer<T>, K>>;
	errors?: ActionErrors<Omit<z.infer<T>, E>>;
} | undefined;
