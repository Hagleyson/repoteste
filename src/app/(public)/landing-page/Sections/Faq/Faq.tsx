export default function FaqSection() {
	return (
		<section className="w-full min-h-[100vh] flex">
			<div className="container flex-1 mx-auto p-10 sm:px-10 lg:px-20 grid grid-cols-1 lg:grid-cols-2 gap-y-4">
				<div className="h-full w-full flex flex-col items-center justify-center gap-2 md:gap-5">
					<h1 className="text-3xl md:text-5xl font-bold text-center">
						Perguntas Frequentes
					</h1>
					<span className="text-xl md:text-4xl font-bold text-center">
						(FAQ)
					</span>
				</div>
				<div className="h-full w-full flex flex-col items-center justify-start lg:justify-center gap-5">
					<div className="collapse collapse-arrow bg-base-200">
						<input
							type="radio"
							name="my-accordion-2"
							defaultChecked
						/>
						<div className="collapse-title text-lg md:text-xl font-medium">
							Como o Agente IA calcula os descontos possíveis com
							os bancos?
						</div>
						<div className="collapse-content">
							<p>
								Nosso Agente utiliza uma tabela de descontos
								atualizada para cada instituição bancária,
								simulando o melhor cenário de negociação com
								base nas suas parcelas atrasadas.
							</p>
						</div>
					</div>
					<div className="collapse collapse-arrow bg-base-200">
						<input type="radio" name="my-accordion-2" />
						<div className="collapse-title text-lg md:text-xl font-medium">
							O que acontece se o carro que estou analisando não
							for uma boa compra?
						</div>
						<div className="collapse-content">
							<p>
								Se o carro não for viável, você terá todas as
								informações necessárias para negociar um preço
								melhor ou desistir do negócio. Tudo com total
								segurança.
							</p>
						</div>
					</div>
					<div className="collapse collapse-arrow bg-base-200">
						<input type="radio" name="my-accordion-2" />
						<div className="collapse-title text-lg md:text-xl font-medium">
							Posso cancelar minha assinatura a qualquer momento?
						</div>
						<div className="collapse-content">
							<p>
								Sim! Oferecemos flexibilidade total. Você pode
								cancelar a qualquer momento, sem taxas ou
								multas.
							</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
