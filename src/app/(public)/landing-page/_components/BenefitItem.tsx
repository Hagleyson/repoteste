import React from "react";
import { Check } from "lucide-react";

interface BenefitItemProps {
	title: string;
	description: string;
}

const BenefitItem: React.FC<BenefitItemProps> = ({ title, description }) => {
	return (
		<div className="flex flex-col space-y-3">
			<div className="flex items-start">
				{/* Teal square with check icon */}
				<div className="flex-shrink-0 mr-3">
					<div className="bg-luxury-purple w-10 h-10 rounded-md flex items-center justify-center shadow-[0_0_10px_rgba(44,166,164,0.5)]">
						<Check
							size={22}
							className="text-white"
							strokeWidth={3}
						/>
					</div>
				</div>

				{/* Content */}
				<div className="flex flex-col">
					{/* Title with increased contrast */}
					<h4 className="text-lg md:text-xl font-bold text-white mb-1 neon-text">
						{title}
					</h4>

					{/* Description */}
					<p className="text-gray-200 leading-relaxed">
						{description}
					</p>
				</div>
			</div>
		</div>
	);
};

export default BenefitItem;

