import Image from "next/image";

export default function InstructionsSection() {
	return (
		<section className="w-full min-h-[100vh] flex">
			<div className="container flex-1 mx-auto p-10 sm:px-10 lg:px-20 flex flex-col gap-10">
				<div className="flex flex-col lg:flex-row-reverse gap-10 items-center justify-center">
					<div className="max-w-prose h-full flex flex-col gap-2 justify-center">
						<div>
							<h1 className="text-3xl md:text-2xl font-medium">
								Forneça as informações do veículo
							</h1>
						</div>
						<p className="text-lg">
							Em poucos minutos, você informa o{" "}
							<span className="font-medium">modelo</span>,{" "}
							<span className="font-medium">ano</span> e os dados
							do{" "}
							<span className="font-medium">financiamento</span>.
							O agente de IA{" "}
							<span className="font-medium">
								faz todo o resto.
							</span>
						</p>
					</div>
					<Image
						src="/LP/dataProcessing.svg"
						className="max-w-sm rounded-lg drop-shadow-md md:size-52 basis-1/2"
						alt="logo"
						width={150}
						height={150}
					/>
				</div>
				<div className="flex flex-col lg:flex-row gap-10 items-center justify-center">
					<div className="max-w-prose h-full flex flex-col gap-2 justify-center">
						<div>
							<h1 className="text-3xl md:text-2xl font-medium">
								Tome a melhor decisão
							</h1>
						</div>
						<p className="text-lg">
							Com a análise em mãos, você terá a clareza
							necessária para decidir se deve{" "}
							<span className="font-medium">comprar</span> o
							carro, <span className="font-medium">negociar</span>{" "}
							um melhor preço ou{" "}
							<span className="font-medium">desistir</span> da
							compra.
						</p>
					</div>
					<Image
						src="/LP/decision.svg"
						className="max-w-sm rounded-lg drop-shadow-md md:size-52 basis-1/2"
						alt="logo"
						width={150}
						height={150}
					/>
				</div>
			</div>
		</section>
	);
}
