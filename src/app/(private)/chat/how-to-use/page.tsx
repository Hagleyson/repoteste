import React from "react";

export default function HowToUsePage() {
	return (
		<div className="w-full max-h-[85vh] overflow-y-scroll bg-background">
			<div className="max-w-3xl mx-auto px-6 py-8 text-foreground">
				{/* Header Section */}
				<header className="mb-10 border-b-2 border-cBlue pb-4">
					<h1 className="text-3xl font-bold text-gray-200">
						Como usar seu Assistente de Análise de Veículos
					</h1>
					<p className="text-lg text-gray-300 mt-2">
						Seu guia especializado em veículos financiados
					</p>
				</header>

				{/* Main Content */}
				<div className="space-y-10">
					{/* Welcome Section */}
					<section>
						<h2 className="text-xl font-semibold text-gray-200 mb-3">
							Bem-vindo(a)!
						</h2>
						<p className="text-gray-300">
							Aqui está um guia prático para aproveitar ao máximo nosso assistente de análise de veículos financiados. Vamos te guiar passo a passo!
						</p>
					</section>

					{/* Getting Started */}
					<section>
						<h3 className="text-lg font-semibold text-gray-200 mb-2">Primeiros Passos</h3>
						<ul className="list-disc pl-5 space-y-1">
							<li className="text-gray-300">Diga "Olá" ou informe os dados do seu veículo</li>
							<li className="text-gray-300">Nosso assistente é intuitivo e amigável</li>
						</ul>

						<h3 className="text-lg font-semibold text-gray-200 mt-6 mb-2">
							Informações Necessárias
						</h3>
						<ol className="list-decimal pl-5 space-y-1">
							<li className="text-gray-300">Modelo e ano do carro</li>
							<li className="text-gray-300">Parcelas pagas, atrasadas e restantes</li>
							<li className="text-gray-300">Valor da parcela</li>
							<li className="text-gray-300">Banco financiador</li>
							<li className="text-gray-300">Valor FIPE e preço pedido</li>
						</ol>
					</section>

					{/* How to Interact */}
					<section>
						<h3 className="text-lg font-semibold text-gray-200 mb-2">Como Conversar</h3>
						<p className="font-medium text-cBlue">Exemplo Direto:</p>
						<p className="mt-1 pl-4 text-gray-300">
							"Onix 2020, Bradesco, 24 parcelas pagas, 7 atrasadas, 36 de R$1.500, FIPE R$62.000"
						</p>
						<p className="font-medium text-cBlue mt-3">Exemplo Natural:</p>
						<p className="mt-1 pl-4 text-gray-300">
							"Oi, quero analisar meu carro financiado"
						</p>
					</section>

					{/* Results and Tips */}
					<section>
						<h3 className="text-lg font-semibold text-gray-200 mb-2">
							O que Você Recebe
						</h3>
						<ul className="list-disc pl-5 space-y-1">
							<li className="text-gray-300">Análise completa da situação</li>
							<li className="text-gray-300">Três opções de negócio</li>
							<li className="text-gray-300">Lucro por opção e melhor escolha</li>
						</ul>

						<h3 className="text-lg font-semibold text-gray-200 mt-6 mb-2">
							Dicas Úteis
						</h3>
						<ul className="list-disc pl-5 space-y-1">
							<li className="text-gray-300">Seja preciso nos dados</li>
							<li className="text-gray-300">Peça explicações se necessário</li>
							<li className="text-gray-300">Informe se faltar algum dado</li>
						</ul>
					</section>

					{/* Questions */}
					<section>
						<h3 className="text-lg font-semibold text-gray-200 mb-2">
							Perguntas que Você Pode Fazer
						</h3>
						<ul className="list-disc pl-5 space-y-1">
							<li className="text-gray-300">"Qual opção dá mais lucro?"</li>
							<li className="text-gray-300">"Explique a opção de aluguel"</li>
							<li className="text-gray-300">"Quanto tempo para o melhor desconto?"</li>
							<li className="text-gray-300">"Simplifique os cálculos"</li>
						</ul>
					</section>

					{/* Final Note */}
					<section className="border-t-2 border-cBlue pt-6 text-center">
						<h2 className="text-xl font-bold text-gray-200 mb-2">
							Pronto para começar?
						</h2>
						<p className="text-gray-300">
							Diga "Olá" ou envie os dados do seu veículo agora mesmo!
						</p>
						<p className="text-gray-300 font-semibold mt-2">
							Estamos aqui para te ajudar em cada etapa.
						</p>
					</section>
				</div>
			</div>
		</div>
	);
}