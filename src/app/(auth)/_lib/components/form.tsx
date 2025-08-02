import React from "react";
import FormError from "@/app/(auth)/_lib/components/form-error";

interface FormProps {
	header: string;
	subheader?: string;
	formAction:
		| string
		| ((formData: FormData) => void | Promise<void>)
		| undefined;
	formErrors?: string[];
	children?: React.ReactNode;
}

export default function Form({
	header,
	subheader,
	formAction,
	formErrors,
	children,
}: FormProps) {
	return (
		<form
			action={formAction}
			className="bg-gradient-to-br from-purple-800 to-purple-900 rounded-xl shadow-xl text-white  p-12 rounded-lg w-96 max-w-full flex justify-center items-center flex-col gap-4"
		>
			<FormError messages={formErrors} />

			<h2 className="font-bold text-lg mb-2 text-center">{header}</h2>
			{subheader && <h3 className="mb-5 text-md">{subheader}</h3>}

			{children}
		</form>
	);
}

