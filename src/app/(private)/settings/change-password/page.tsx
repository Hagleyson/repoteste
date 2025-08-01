import Link from "next/link";
import { FaArrowCircleLeft } from "react-icons/fa";

export default function ChangePasswordPage() {
    return (
        <div className="flex flex-col gap-5">
			<div className="flex gap-1 items-center">
				<Link href="/settings" className="btn btn-ghost">
					<FaArrowCircleLeft className="size-6" />
				</Link>
				<h1 className="text-xl font-bold">Alterar senha</h1>
			</div>

		</div>
    )
}