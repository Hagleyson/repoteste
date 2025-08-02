import Link from "next/link";

export default function Footer({ logo = true }: { logo?: boolean } = {}) {
	return (
		<footer className="footer footer-center  p-10 ">
			<aside>
				<p className="font-bold">
					{!logo ? (
						<Link href={"/"}>
							<span className="text-[#00b6ff]/90">
								Metodo Alfa IA
							</span>
						</Link>
					) : (
						<span>Metodo Alfa IA</span>
					)}
					<br />
					Aprimorando vendas desde 2024
				</p>
				<p>
					Copyright © {new Date().getFullYear()} - Todos os direitos
					reservados
				</p>
			</aside>
		</footer>
	);
}

