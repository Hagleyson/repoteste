"use client";

import React from "react";
import { useFormStatus } from "react-dom";

interface FormInputProps {
	type: "email" | "password" | "text" | "tel";
	name: string;
	defaultValue?: string;
	placeholder?: string;
	errors?: string[] | undefined;
	readOnly?: boolean;
	ref?: React.RefObject<HTMLInputElement>;
	autocomplete?: string;
}

export default function FormInput({
	type,
	name,
	placeholder,
	defaultValue,
	errors,
	readOnly,
	ref,
	autocomplete,
}: FormInputProps) {
	const hasError = errors && errors.length > 0;
	const { pending } = useFormStatus();

	return (
		<div className="w-full">
			<input
				name={name}
				type={type}
				ref={ref}
				autoComplete={autocomplete}
				className={`bg-purple-900 input input-bordered w-full ${hasError && "input-error"}`}
				placeholder={placeholder}
				readOnly={pending || readOnly}
				defaultValue={defaultValue}
			/>

			{hasError &&
				errors?.map((error, index) => (
					<p key={index} className="text-error text-sm italic mt-1">
						{error}
					</p>
				))}
		</div>
	);
}

