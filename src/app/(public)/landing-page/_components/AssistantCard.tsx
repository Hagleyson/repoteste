import React from "react";
import {
	CircuitBoard,
	Zap,
	Microchip,
	Atom,
	Database,
	Server,
	Code,
	Layers,
	Cloud,
	Rocket,
} from "lucide-react";

interface AssistantCardProps {
	number: number;
	title: string;
	description: string;
}

const AssistantCard: React.FC<AssistantCardProps> = ({
	number,
	title,
	description,
}) => {
	// Array of tech icons to use based on the assistant number
	const getTechIcon = () => {
		const icons = [
			<Microchip size={16} key={1} className="text-luxury-purple/100" />,
			<Database size={16} key={2} className="text-luxury-purple/100" />,
			<Atom size={16} key={3} className="text-luxury-purple/100" />,
			<CircuitBoard
				size={16}
				key={4}
				className="text-luxury-purple/100"
			/>,
			<Server size={16} key={5} className="text-luxury-purple/100" />,
			<Code size={16} key={6} className="text-luxury-purple/100" />,
			<Rocket size={16} key={7} className="text-luxury-purple/100" />,
		];
		return icons[(number - 1) % icons.length];
	};

	return (
		<div className="border border-luxury-purple bg-purple-900/90 rounded-lg p-6 hover:translate-y-[-5px] transition-all duration-500 relative z-10 group shadow-xl">
			{/* Enhanced neon border effect */}
			<div className="absolute inset-0 rounded-lg border border-luxury-purple opacity-80 shadow-[0_0_15px_rgba(44,166,164,0.5)] pointer-events-none"></div>

			{/* Tech pattern background */}
			<div className="absolute inset-0 rounded-lg overflow-hidden opacity-20">
				<div className="w-full h-full bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2720%27%20height%3D%2720%27%20viewBox%3D%270%200%2020%2020%27%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%3E%3Cpath%20d%3D%27M2%202h2v2H2zM6%202h2v2H6zM10%202h2v2h-2zM2%206h2v2H2zM6%206h2v2H6zM10%206h2v2h-2zM14%206h2v2h-2zM2%2010h2v2H2zM6%2010h2v2H6zM10%2010h2v2h-2zM14%2010h2v2h-2z%27%20fill%3D%27%232CA6A4%27%20fill-opacity%3D%270.4%27%20fill-rule%3D%27evenodd%27%2F%3E%3C%2Fsvg%3E')]"></div>
			</div>

			<div className="flex items-start relative z-10">
				{/* Number badge */}
				<div className="flex-shrink-0">
					<div className="bg-gradient-to-tr from-luxury-purple to-luxury-purple/80 text-white font-playfair rounded-lg w-16 h-16 flex items-center justify-center font-bold shadow-[0_0_10px_rgba(255, 255, 255, 0.7)] relative overflow-hidden">
						{/* Animated background for the number box */}
						<div className="absolute inset-0 bg-gradient-to-tr from-luxury-purple to-luxury-purple/80"></div>

						{/* Number with glow effect */}
						<span className="relative z-10 text-3xl text-white neon-text">
							{number}
						</span>

						{/* Small tech icon */}
						<div className="absolute bottom-1 right-1">
							{getTechIcon()}
						</div>
					</div>
				</div>

				{/* Text content */}
				<div className="ml-5">
					<h3 className="font-bold text-xl mb-3 font-playfair text-luxury-purple neon-text">
						{title}
						<Zap
							size={16}
							className="ml-2 text-luxury-purple inline-block"
						/>
					</h3>
					<p className="text-purple-100 leading-relaxed">
						{description}
					</p>
				</div>
			</div>
		</div>
	);
};

export default AssistantCard;

