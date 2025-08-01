import Link from "next/link";
import ForgotPasswordForm from "@/app/(auth)/forgot-password/forgot-password-form";

export default function ForgotPasswordPage() {

	return (
		<div>
			<div
				className="h-screen flex flex-col justify-center items-center px-5 bg-base-200">
				
				<ForgotPasswordForm />

				<div className="flex items-center">
					<span className="text-sm">Voltar para</span>
					<Link href="/sign-in"
						  className="text-sm btn pl-1 btn-link">Login</Link>
				</div>
			</div>
		</div>
	);
}
