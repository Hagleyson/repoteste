"use client";

import React from "react";
import { useFormStatus } from "react-dom";

interface FormSubmitProps {
	text: string;
}

export default function FormSubmit({ text }: FormSubmitProps) {
	const { pending } = useFormStatus();

	return <button type="submit" className="btn btn-info w-full"
				   disabled={pending}>
		{pending && <span className="loading loading-spinner"></span>}
		{text}
	</button>
}
