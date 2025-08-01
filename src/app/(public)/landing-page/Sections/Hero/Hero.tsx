import Link from "next/link";
import Image from "next/image";

export default function HeroSection() {
	return (
		<section className="w-full min-h-[90vh] flex">
			<div className="hero container flex-1 mx-auto px-10 sm:px-10 lg:px-20 bg-base-100">
				<div className="hero-content w-full h-full bg-base-100 gap-5 sm:gap-10 flex-col lg:flex-row-reverse pb-20">
					<Image
						src="/Logos/LogoSymbol.svg"
						className="max-w-sm rounded-lg drop-shadow-md sm:size-44 lg:size-60 animate-spin-slow"
						alt="logo"
						width={150}
						height={150}
					/>
					<div className="max-w-prose">
						<div className="flex flex-col gap-2">
							<Image
								src="/Logos/LogoTextBlue.svg"
								className="max-w-sm drop-shadow-md w-full sm:w-80 md:w-1/2"
								alt="logo"
								width={150}
								height={50}
							/>
							<h1 className={"text-3xl md:text-4xl font-bold text-cBlue max-sm:mt-5 mb-5 "}>
								Calculadora Inteligente
							</h1>
							<h2 className="text-xl md:text-2xl font-bold">
								Faça o cálculo exato e não perca dinheiro ao
								comprar seu carro.
							</h2>
						</div>

						<p className="py-6 text-lg">
							Comprar um carro pode ser uma{" "}
							<span className="font-medium">armadilha</span> se
							você não souber calcular os números corretamente,
							mas com nosso{" "}
							<span className="font-bold">Agente de IA</span>,
							você faz uma análise completa, entende os riscos e{" "}
							<span className="font-medium">
								maximiza seu lucro
							</span>{" "}
							antes de tomar qualquer decisão. Evite surpresas e
							faça o{" "}
							<span className="font-medium">
								melhor negócio com confiança.
							</span>
						</p>
						<div className="flex flex-col sm:flex-row gap-5">
							<Link
								href={"/sign-in"}
								className="btn bg-cBlue hover:bg-cGray text-white max-sm:flex-1"
							>
								Entrar
							</Link>
							<Link
								href={"/sign-up"}
								className="btn bg-cBlue hover:bg-cGray text-white max-sm:flex-1"
							>
								Cadastrar-se
							</Link>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
