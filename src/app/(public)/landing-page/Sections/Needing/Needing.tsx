import Image from "next/image";

export default function NeedingSection() {
	return (
		<section className="w-full min-h-[60vh] bg-base-300 flex">
			<div className="container flex-1 mx-auto p-10 sm:px-10 lg:px-20 flex flex-col lg:flex-row gap-10 items-center justify-center">
				<div className="max-w-prose h-full flex flex-col gap-2 justify-center">
					<div>
						<h1 className="text-2xl md:text-2xl font-medium">
							Por que você{" "}
							<span className="font-bold">precisa</span> desta
							Ferramenta antes de fechar Negócio?
						</h1>
					</div>
					<p className="text-lg">
						Você está prestes a comprar um carro endividado, mas{" "}
						<span className="font-medium">
							será que vale mesmo a pena?
						</span>{" "}
						Nosso Agente de IA vai{" "}
						<span className="font-medium">direto ao ponto:</span>{" "}
						ele calcula todos os{" "}
						<span className="font-medium">custos</span>, possíveis{" "}
						<span className="font-medium">descontos</span> e projeta
						o <span className="font-medium">lucro potencial</span>,
						te mostrando se o veículo é uma{" "}
						<span className="font-medium">oportunidade</span> ou uma{" "}
						<span className="font-medium">cilada</span>.
					</p>
				</div>
				<Image
					src="/LP/chatBot.svg"
					className="max-w-sm rounded-lg drop-shadow-md md:size-52 basis-1/2"
					alt="logo"
					width={150}
					height={150}
				/>
			</div>
		</section>
	);
}
