import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";

interface FAQItemProps {
	question: string;
	answer: string;
}

const FAQItem: React.FC<FAQItemProps> = ({ question, answer }) => {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="border-b border-gray-200 py-4">
			<button
				className="flex justify-between items-center w-full text-left font-medium"
				onClick={() => setIsOpen(!isOpen)}
			>
				<span>{question}</span>
				<span className="ml-2">
					{isOpen ? (
						<Minus size={18} className="text-primary" />
					) : (
						<Plus size={18} className="text-primary" />
					)}
				</span>
			</button>
			{isOpen && <p className="mt-2 text-gray-600">{answer}</p>}
		</div>
	);
};

const FAQ: React.FC = () => {
	return (
		<div className="w-full max-w-3xl mx-auto">
			<h2 className="text-2xl font-bold mb-6 text-center">
				Perguntas Frequentes
			</h2>

			<FAQItem
				question="Preciso ter experiência com IA para usar os assistentes?"
				answer="Não! O TIME IA foi especialmente desenvolvido para iniciantes sem conhecimento técnico. Se você consegue usar WhatsApp, consegue usar nossos assistentes."
			/>

			<FAQItem
				question="Quanto tempo leva para ver resultados?"
				answer="Muitos usuários começam a implementar seus modelos de negócio em menos de uma semana e veem os primeiros resultados financeiros em 2-4 semanas."
			/>

			<FAQItem
				question="Isso funciona em qualquer nicho?"
				answer="Sim! Os 7 assistentes são projetados para identificar oportunidades em praticamente qualquer nicho ou setor, adaptando-se ao seu perfil e interesses."
			/>

			<FAQItem
				question="O acesso é realmente vitalício?"
				answer="Sim! Com um único pagamento você garante acesso vitalício ao TIME IA e a todas as atualizações futuras."
			/>

			<FAQItem
				question="Como funciona a garantia?"
				answer="Temos uma garantia dupla: nos primeiros 15 dias, você pode solicitar reembolso integral se não ficar satisfeito. E oferecemos uma garantia de implementação de 60 dias com consultoria personalizada."
			/>
		</div>
	);
};

export default FAQ;
