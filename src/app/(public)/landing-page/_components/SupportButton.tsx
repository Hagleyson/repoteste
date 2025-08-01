import Link from "next/link";
import { IoLogoWhatsapp } from "react-icons/io5";

export default function SupportButton() {
	return (
		<Link
			href={"https://wa.me/5551997760077"}
			target="_blank"
			className="btn btn-circle fixed bottom-5 md:bottom-10 right-5 md:right-10 text-cBlue size-14"
		>
			<IoLogoWhatsapp className="size-8" />
		</Link>
	);
}
