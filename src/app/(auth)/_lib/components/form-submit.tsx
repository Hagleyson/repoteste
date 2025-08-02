"use client";

import React from "react";
import { useFormStatus } from "react-dom";

interface FormSubmitProps {
	text: string;
}

export default function FormSubmit({ text }: FormSubmitProps) {
	const { pending } = useFormStatus();

	return (
		<button
			type="submit"
			className="btn btn-info w-full bg-purple-800 text-purple-100 font-bold py-4 px-8 rounded-lg hover:bg-purple-700 transition-colors border border-luxury-teal/20"
			disabled={pending}
		>
			{pending && <span className="loading loading-spinner"></span>}
			{text}
		</button>
	);
}

