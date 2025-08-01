import FunctCard from "./_components/FunctCard";
import Image from "next/image";

export default function FunctionalitiesSection() {
	return (
		<section
			className="w-full min-h-[100vh] flex"
		>
			<div className="container flex-1 mx-auto p-10 sm:px-10 lg:px-20">
				<div className="flex flex-col w-full h-full justify-center items-center gap-20">
					<div className="">
						<h1 className="text-3xl md:text-2xl font-medium">
							O que o nosso agente de Inteligência Artificial faz
							por você
						</h1>
					</div>
					<div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4">
						<FunctCard
							icon={<Image src={"/LP/loop.svg"} alt="loop process" width={200} height={200} />}
							title="Avalia a dívida real"
						/>
						<FunctCard
							icon={<Image src={"/LP/discountSimulation.svg"} alt="discount simulation" width={200} height={200} />}
							title="Simula descontos bancários"
						/>
						<FunctCard
							icon={<Image src={"/LP/goalAchieve.svg"} alt="loop process" width={200} height={200} />}
							title="Prevê o lucro potencial"
						/>
					</div>
				</div>
			</div>
		</section>
	);
}
