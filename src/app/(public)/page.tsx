"use client";
import { Check } from "lucide-react";
import React from "react";
import AssistantCard from "./landing-page/_components/AssistantCard";
import BenefitItem from "./landing-page/_components/BenefitItem";
import Testimonial from "./landing-page/_components/Testimonial";
import Countdown from "./landing-page/_components/Countdown";
import FAQ from "./landing-page/_components/FAQ";
import { useRouter } from "next/navigation";

// Desabilita a geração estática para esta página
export const dynamic = "force-dynamic";

export default function LandingPage() {
	const targetDate = new Date("Jul 20, 2025 23:59:59");

	const router = useRouter();

	const scrollToSection = (id: string) => {
		document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
	};

	const handleSubscription = () => {
		router.push("/subscriptions");
	};

	return (
		<div className="min-h-screen bg-gradient-to-b from-purple-900 to-purple-800 text-purple-100">
			<header className="bg-gradient-to-r from-deep-blue/90 to-purple-900/95 py-20 px-4 text-purple-100 border-b border-luxury-teal/20 relative overflow-hidden">
				<div className="absolute inset-0 circuit-pattern opacity-10"></div>
				<div className="absolute inset-0 tech-scan-line"></div>
				<div className="container mx-auto max-w-5xl text-center relative z-10">
					<p className="uppercase font-semibold tracking-wider mb-4 neon-text">
						📊 CATALIZADORES
					</p>
					<h1 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight ">
						DE ZERO A LUCRO COM{" "}
						<span className="gradient-text">
							INTELIGÊNCIA ARTIFICIAL
						</span>
					</h1>
					<p className="text-xl md:text-2xl mb-8 text-purple-300 max-w-3xl mx-auto">
						Descubra como pessoas comuns estão faturando com IA sem
						entender nada de programação
					</p>
					<h2 className="text-xl md:text-2xl font-semibold mb-8 bg-purple-800/80 p-4 rounded-lg inline-block border border-luxury-teal/30 tech-border">
						7 ASSISTENTES DE IA QUE TRANSFORMAM SEU CONHECIMENTO
						BÁSICO DE CHATGPT
						<br />
						EM UM NEGÓCIO LUCRATIVO EM MENOS DE 30 DIAS
					</h2>

					<div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">
						<button
							onClick={() => scrollToSection("offer")}
							className="cta-button neon-pulse"
						>
							QUERO CONHECER OS ASSISTENTES
						</button>
						<button
							onClick={() => scrollToSection("testimonials")}
							className="bg-purple-800 text-purple-100 font-bold py-4 px-8 rounded-lg hover:bg-purple-700 transition-colors border border-luxury-teal/20"
						>
							VER DEPOIMENTOS
						</button>
					</div>
				</div>
			</header>
			<section
				id="intro"
				className="section-container max-w-4xl relative"
			>
				<div className="absolute inset-0 dot-pattern opacity-5"></div>
				<div className="animate-on-scroll relative z-10">
					<h2 className="text-center mb-12 text-purple-100">
						Transforme seu conhecimento em um negócio rentável
					</h2>
					<div className="bg-purple-800/80 rounded-xl shadow-purple p-8 mb-12 border border-luxury-teal/20">
						<p className="text-lg mb-6 text-purple-200">
							Você já tentou usar Gemini não sabe como transformar
							isso em dinheiro?
						</p>
						<p className="text-lg mb-6 text-purple-200">
							Todo mundo fala que IA é o futuro...
						</p>
						<p className="text-lg mb-6 text-purple-200">
							Mas quando você tenta entender como ganhar dinheiro
							com isso, só encontra cursos técnicos complicados ou
							promessas vazias de &quot;ficar rico do dia para a
							noite&quot;.
						</p>
						<p className="text-lg font-semibold mb-6 text-purple-100">
							O problema é que ninguém te mostrou o CAMINHO
							COMPLETO:
						</p>
						<ul className="mb-6 space-y-2">
							<li className="flex items-center">
								<Check
									size={20}
									className="text-luxury-purple mr-2"
								/>
								<span className="text-purple-200">
									Que tipo de negócio combina com seu perfil
								</span>
							</li>
							<li className="flex items-center">
								<Check
									size={20}
									className="text-luxury-purple mr-2"
								/>
								<span className="text-purple-200">
									Como validar se a ideia realmente funciona
								</span>
							</li>
							<li className="flex items-center">
								<Check
									size={20}
									className="text-luxury-purple mr-2"
								/>
								<span className="text-purple-200">
									Quais ferramentas de IA usar (e COMO usar)
								</span>
							</li>
							<li className="flex items-center">
								<Check
									size={20}
									className="text-luxury-purple mr-2"
								/>
								<span className="text-purple-200">
									E principalmente: como colocar tudo em
									PRÁTICA
								</span>
							</li>
						</ul>
						<p className="text-lg font-semibold text-purple-100">
							É por isso que criamos o CATALIZADORES - 7
							assistentes que guiam você do zero até seu primeiro
							faturamento com inteligência artificial.
						</p>
					</div>
				</div>
			</section>

			<section
				id="assistants"
				className="section-container bg-gradient-to-b from-purple-800 to-purple-900 max-w-5xl relative shadow-purple border border-luxury-teal/20 rounded-xl"
			>
				<div className="absolute inset-0 data-stream opacity-5"></div>
				<div className="text-center mb-12 animate-on-scroll relative z-10">
					<h2 className="mb-4 text-purple-100">
						CONHEÇA OS 7 ASSISTENTES QUE VÃO MUDAR SUA VIDA
					</h2>
				</div>

				<div className="grid md:grid-cols-2 gap-6 relative z-10">
					<div className="animate-on-scroll">
						<AssistantCard
							number={1}
							title="ANALISADOR DE PERFIL"
							description="Descubra qual tipo de negócio digital combina com sua personalidade (Acabaram-se os dias de tentar modelos que não funcionam para você!)"
						/>
					</div>

					<div className="animate-on-scroll">
						<AssistantCard
							number={2}
							title="GERADOR DE MODELOS DE NEGÓCIO"
							description="Receba 5 ideias de negócios VIÁVEIS adaptadas ao seu perfil, com estimativas reais de faturamento."
						/>
					</div>

					<div className="animate-on-scroll">
						<AssistantCard
							number={3}
							title="VALIDADOR DE IDEIAS"
							description="Nunca mais perca tempo com ideias que não funcionam! Aprenda a testar seu modelo de negócio antes de investir tempo e dinheiro."
						/>
					</div>

					<div className="animate-on-scroll">
						<AssistantCard
							number={4}
							title="ESTRATEGISTA DE NICHO"
							description="Defina seu público perfeito e crie uma proposta irresistível que faz clientes virem até você."
						/>
					</div>

					<div className="animate-on-scroll">
						<AssistantCard
							number={5}
							title="ESPECIALISTA EM FERRAMENTAS"
							description="Descubra exatamente quais ferramentas de IA usar (mesmo sendo iniciante) para automatizar seu negócio."
						/>
					</div>

					<div className="animate-on-scroll">
						<AssistantCard
							number={6}
							title="CRIADOR DE TUTORIAIS"
							description="Chega de vídeos confusos! Receba tutoriais passo a passo das ferramentas que você precisa dominar."
						/>
					</div>

					<div className="md:col-span-2 animate-on-scroll">
						<AssistantCard
							number={7}
							title="MENTOR TIOZÃO EXECUTOR"
							description="Seu mentor pessoal de produtividade que mantém você focado nas ações que realmente trazem resultados."
						/>
					</div>
				</div>

				<div className="mt-10 text-center relative z-10">
					<button
						onClick={() => scrollToSection("offer")}
						className="cta-button animate-pulse-glow"
					>
						QUERO OS 7 ASSISTENTES AGORA
					</button>
				</div>
			</section>

			<section
				id="benefits"
				className="section-container max-w-4xl relative"
			>
				<div className="absolute inset-0 pattern-lines opacity-5"></div>
				<div className="text-center mb-12 animate-on-scroll relative z-10">
					<h2 className="mb-4 text-purple-100">
						O QUE VOCÊ VAI CONQUISTAR COM O CATALIZADORES:
					</h2>
				</div>

				<div className="grid md:grid-cols-2 gap-8 relative z-10">
					<div className="animate-on-scroll">
						<BenefitItem
							title="CLAREZA"
							description="Fim da confusão sobre qual caminho seguir no mundo da IA"
						/>
					</div>

					<div className="animate-on-scroll">
						<BenefitItem
							title="ECONOMIA"
							description="Sem gastar anos aprendendo programação ou técnicas avançadas"
						/>
					</div>

					<div className="animate-on-scroll">
						<BenefitItem
							title="PERSONALIZAÇÃO"
							description="Um plano adaptado ao SEU perfil e às SUAS habilidades"
						/>
					</div>

					<div className="animate-on-scroll">
						<BenefitItem
							title="PRATICIDADE"
							description="Aprenda apenas o que você precisa para começar a faturar"
						/>
					</div>

					<div className="animate-on-scroll">
						<BenefitItem
							title="RESULTADOS RÁPIDOS"
							description="Sistema passo a passo que elimina a procrastinação"
						/>
					</div>

					<div className="animate-on-scroll">
						<BenefitItem
							title="AUTOMAÇÃO"
							description="Descubra como fazer a IA trabalhar por você enquanto dorme"
						/>
					</div>

					<div className="md:col-span-2 animate-on-scroll">
						<BenefitItem
							title="ACOMPANHAMENTO"
							description="Tenha um mentor para garantir que você execute o plano"
						/>
					</div>
				</div>

				<div className="mt-10 bg-luxury-purple/20 rounded-lg p-6 text-center animate-on-scroll relative z-10">
					<p className="text-lg font-semibold text-purple-100">
						Tudo isso sem precisar entender códigos, algoritmos ou
						qualquer linguagem técnica!
					</p>
				</div>
			</section>

			<section id="testimonials" className="section-container max-w-4xl">
				<div className="text-center mb-12 animate-on-scroll">
					<h2 className="mb-4 text-purple-100">
						PESSOAS COMUNS QUE JÁ ESTÃO APROVEITANDO O PODER DOS 7
						ASSISTENTES:
					</h2>
				</div>

				<div className="grid md:grid-cols-3 gap-6">
					<div className="animate-on-scroll">
						<Testimonial
							quote="Eu só sabia usar o Geminipara tarefas básicas. Em 3 semanas usando o CATALIZADORES, criei um serviço de criação de conteúdo que já me rendeu R$1.200 no primeiro mês."
							author="Maria"
							role="42 anos, professora"
						/>
					</div>

					<div className="animate-on-scroll">
						<Testimonial
							quote="Sempre achei que IA era coisa de programador. Com os 7 assistentes, descobri como criar um negócio de criação de apresentações com IA e já tenho 3 clientes fixos."
							author="Carlos"
							role="38 anos, designer"
						/>
					</div>

					<div className="animate-on-scroll">
						<Testimonial
							quote="O Assistente Validador de Ideias me salvou de investir em um modelo que não daria certo. Redirecionei para outra ideia sugerida e estou faturando R$2.500 por mês com apenas 2 horas de trabalho diário."
							author="Juliana"
							role="31 anos, contadora"
						/>
					</div>
				</div>
			</section>

			<section id="offer" className="section-container max-w-3xl">
				<div className="bg-gradient-to-br from-purple-800 to-purple-900 rounded-xl shadow-xl overflow-hidden animate-on-scroll border border-luxury-teal/30">
					<div className="bg-gradient-to-r from-deep-blue to-rich-navy text-white p-6 text-center border-b border-luxury-teal/30">
						<h2 className="mb-2">
							OFERTA ESPECIAL DE LANÇAMENTO - ACESSO VITALÍCIO
						</h2>
						<p className="text-lg">
							Normalmente, um sistema completo de mentoria em IA
							custaria mais de R$1.997
						</p>
					</div>

					<div className="p-8 text-center">
						<p className="text-lg mb-2">
							Mas até{" "}
							<span className="font-bold text-luxury-purple">
								20 DE JULHO
							</span>
							, você garante acesso aos 7 ASSISTENTES por apenas:
						</p>

						<div className="my-8">
							<p className="text-5xl font-bold mb-2 text-purple-100">
								R$369,00
							</p>
							<p className="text-xl font-semibold text-purple-300">
								PAGAMENTO ÚNICO
							</p>
						</div>

						<div className="space-y-2 mb-8 text-center text-purple-200">
							<p className="font-semibold">SEM MENSALIDADES</p>
							<p className="font-semibold">
								SEM TAXAS ESCONDIDAS
							</p>
							<p className="font-semibold">
								SEM COBRANÇAS RECORRENTES
							</p>
						</div>

						<p className="text-xl font-bold text-red-400 mb-4">
							⚠️ ATENÇÃO: O preço aumentará após o dia 20/07 sem
							aviso prévio. Não perca esta oportunidade única!
						</p>

						<p className="text-lg mb-6 text-purple-200">
							Oferta termina em:
						</p>
						<Countdown targetDate={targetDate} />

						<div className="mt-8">
							<button
								id="cta-main"
								onClick={handleSubscription}
								className="cta-button text-xl animate-pulse-glow neon-border"
							>
								QUERO TRANSFORMAR IA EM LUCRO AGORA
								<br />
								<span className="text-sm">
									Acesso Imediato aos 7 Assistentes
								</span>
							</button>
						</div>
					</div>
				</div>
			</section>

			<section id="guarantee" className="section-container max-w-3xl">
				<div className="bg-gradient-to-br from-purple-800 to-purple-900 rounded-xl shadow-teal p-8 animate-on-scroll border border-luxury-teal/30">
					<h2 className="text-center mb-8 text-purple-100">
						GARANTIA DUPLA DE SATISFAÇÃO
					</h2>

					<div className="grid md:grid-cols-2 gap-8">
						<div className="border border-luxury-teal/30 rounded-lg p-6 text-center bg-purple-800/50">
							<div className="w-16 h-16 mx-auto mb-4 rounded-full bg-luxury-purple/20 flex items-center justify-center">
								<span className="text-2xl font-bold text-luxury-purple">
									15
								</span>
							</div>
							<h3 className="text-xl font-bold mb-2 text-purple-100">
								GARANTIA DE 15 DIAS
							</h3>
							<p className="text-purple-200">
								Se em até 15 dias você perceber que os
								assistentes não atendem suas expectativas,
								devolveremos 100% do seu investimento.
							</p>
						</div>

						<div className="border border-luxury-teal/30 rounded-lg p-6 text-center bg-purple-800/50">
							<div className="w-16 h-16 mx-auto mb-4 rounded-full bg-luxury-purple/20 flex items-center justify-center">
								<span className="text-2xl font-bold text-luxury-purple">
									60
								</span>
							</div>
							<h3 className="text-xl font-bold mb-2 text-purple-100">
								GARANTIA DE IMPLEMENTAÇÃO
							</h3>
							<p className="text-purple-200">
								Se você seguir todos os passos e não conseguir
								implementar pelo menos um modelo de negócio com
								IA em 60 dias, nossa equipe fará uma consultoria
								personalizada para identificar e resolver os
								obstáculos.
							</p>
						</div>
					</div>

					<p className="text-center mt-6 font-semibold text-purple-200">
						Não há riscos. Todo o risco é nosso.
					</p>
				</div>
			</section>

			<section id="urgency" className="section-container max-w-3xl">
				<div className="bg-gradient-to-br from-purple-800 to-purple-900 rounded-xl shadow-teal p-8 animate-on-scroll border border-luxury-teal/30">
					<h2 className="text-center mb-6 text-purple-100">
						POR QUE AGIR AGORA?
					</h2>

					<p className="text-lg mb-4 text-purple-200">
						O mercado de IA está crescendo 40% ao ano. Quem entrar
						agora terá vantagem sobre a concorrência.
					</p>

					<div className="my-8">
						<p className="text-lg mb-2 font-semibold text-purple-200">
							A cada dia que passa sem aproveitar o poder da IA:
						</p>
						<ul className="space-y-2 text-purple-200">
							<li className="flex items-start">
								<span className="text-red-400 mr-2">•</span>
								<span>Você perde oportunidades de negócio</span>
							</li>
							<li className="flex items-start">
								<span className="text-red-400 mr-2">•</span>
								<span>
									A concorrência avança enquanto você fica
									para trás
								</span>
							</li>
							<li className="flex items-start">
								<span className="text-red-400 mr-2">•</span>
								<span>
									O tempo que poderia estar automatizando
									tarefas é desperdiçado
								</span>
							</li>
						</ul>
					</div>

					<div className="text-center">
						<p className="text-lg font-semibold mb-4 text-purple-200">
							E mais importante: Esta oferta especial de R$369
							termina em:
						</p>
						<Countdown targetDate={targetDate} />

						<div className="mt-8">
							<button
								onClick={() => scrollToSection("offer")}
								className="cta-button"
							>
								QUERO TRANSFORMAR IA EM LUCRO AGORA
							</button>
						</div>
					</div>
				</div>
			</section>

			<section
				id="faq"
				className="section-container max-w-3xl animate-on-scroll"
			>
				<FAQ />
			</section>

			<section className="section-container max-w-3xl">
				<div className="bg-purple-800/70 rounded-xl p-6 mb-8 animate-on-scroll border border-luxury-teal/20">
					<p className="font-semibold mb-4 text-purple-100">
						P.S.: &quot;Mas eu realmente não entendo nada de
						tecnologia...&quot;
					</p>
					<p className="mb-4 text-purple-200">
						É exatamente por isso que criamos o CATALIZADORES. Nosso
						sistema foi desenhado especificamente para pessoas sem
						conhecimento técnico. Se você consegue usar WhatsApp,
						consegue usar nossos assistentes.
					</p>
				</div>

				<div className="bg-purple-800/70 rounded-xl p-6 animate-on-scroll border border-luxury-teal/20">
					<p className="font-semibold mb-4 text-purple-100">
						P.S.2: &quot;E se eu não tiver tempo?&quot;
					</p>
					<p className="text-purple-200">
						Os assistentes foram projetados para orientar você no
						seu próprio ritmo. Com apenas 30 minutos por dia, você
						consegue implementar todo o sistema. E melhor: após a
						implementação inicial, muitos processos serão
						automatizados, liberando ainda mais seu tempo.
					</p>
				</div>

				<div className="mt-12 text-center">
					<button
						onClick={() => scrollToSection("offer")}
						className="cta-button neon-border"
					>
						QUERO TRANSFORMAR IA EM LUCRO AGORA
					</button>
				</div>
			</section>

			<footer className="bg-purple-900 text-white py-8 px-4 mt-20 border-t border-luxury-teal/20">
				<div className="container mx-auto max-w-5xl">
					<div className="text-center">
						<p className="mb-2">
							© 2025 CATALIZADORES - Todos os direitos reservados
						</p>
						<p className="text-sm text-purple-400">
							Este site não é afiliado ao OpenAI ou ChatGPT.
						</p>
						<div className="mt-4">
							<a
								href="#"
								className="text-purple-400 hover:text-luxury-purple mx-2 transition-colors"
							>
								Termos de Uso
							</a>
							<a
								href="#"
								className="text-purple-400 hover:text-luxury-purple mx-2 transition-colors"
							>
								Política de Privacidade
							</a>
							<a
								href="#"
								className="text-purple-400 hover:text-luxury-purple mx-2 transition-colors"
							>
								Suporte
							</a>
						</div>
					</div>
				</div>
			</footer>
		</div>
	);
}

