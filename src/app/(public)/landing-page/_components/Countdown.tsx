import { useState, useEffect } from "react";

interface CountdownProps {
	targetDate: Date;
}

const Countdown: React.FC<CountdownProps> = ({ targetDate }) => {
	const calculateTimeLeft = () => {
		const difference = +targetDate - +new Date();

		if (difference <= 0) {
			return { days: 0, hours: 0, minutes: 0, seconds: 0 };
		}

		return {
			days: Math.floor(difference / (1000 * 60 * 60 * 24)),
			hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
			minutes: Math.floor((difference / 1000 / 60) % 60),
			seconds: Math.floor((difference / 1000) % 60),
		};
	};

	const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

	useEffect(() => {
		const timer = setTimeout(() => {
			setTimeLeft(calculateTimeLeft());
		}, 1000);

		return () => clearTimeout(timer);
	});

	return (
		<div className="flex justify-center space-x-4 my-6 text-center animate-pulse-glow">
			<div className="flex flex-col items-center">
				<div className="text-3xl md:text-4xl font-bold bg-primary/10 rounded-lg w-16 h-16 md:w-20 md:h-20 flex items-center justify-center">
					{timeLeft.days}
				</div>
				<div className="text-xs md:text-sm mt-1">Dias</div>
			</div>
			<div className="flex flex-col items-center">
				<div className="text-3xl md:text-4xl font-bold bg-primary/10 rounded-lg w-16 h-16 md:w-20 md:h-20 flex items-center justify-center">
					{timeLeft.hours}
				</div>
				<div className="text-xs md:text-sm mt-1">Horas</div>
			</div>
			<div className="flex flex-col items-center">
				<div className="text-3xl md:text-4xl font-bold bg-primary/10 rounded-lg w-16 h-16 md:w-20 md:h-20 flex items-center justify-center">
					{timeLeft.minutes}
				</div>
				<div className="text-xs md:text-sm mt-1">Minutos</div>
			</div>
			<div className="flex flex-col items-center">
				<div className="text-3xl md:text-4xl font-bold bg-primary/10 rounded-lg w-16 h-16 md:w-20 md:h-20 flex items-center justify-center">
					{timeLeft.seconds}
				</div>
				<div className="text-xs md:text-sm mt-1">Segundos</div>
			</div>
		</div>
	);
};

export default Countdown;
