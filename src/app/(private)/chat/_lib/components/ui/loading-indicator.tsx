interface LoadingIndicatorProps {
	message: string;
	progress: number;
	showSpinner?: boolean;
	currentStep?: number;
	totalSteps?: number;
}

export default function LoadingIndicator({
	message,
	progress,
	showSpinner = true,
	currentStep = 0,
	totalSteps = 0,
}: LoadingIndicatorProps) {
	return (
		<div className="flex flex-col items-center space-y-4 p-6 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10">
			{/* Indicador de Etapa */}
			{totalSteps > 0 && (
				<div className="text-center mb-2">
					<div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-300 border border-green-400/30">
						<span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
						Etapa {currentStep + 1} de {totalSteps}
					</div>
				</div>
			)}

			{/* Barra de Progresso */}
			<div className="w-full max-w-md">
				<div className="flex items-center justify-between mb-3">
					<span className="text-sm font-medium text-gray-200">
						{message}
					</span>
					<span className="text-sm font-medium text-blue-400">
						{progress}%
					</span>
				</div>

				{/* Barra de Progresso Principal */}
				<div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
					<div
						className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 ease-out shadow-lg"
						style={{ width: `${progress}%` }}
					></div>
				</div>

				{/* Indicadores de Progresso Secundários */}
				<div className="flex justify-between mt-2">
					{Array.from({ length: 10 }, (_, i) => (
						<div
							key={i}
							className={`w-1 h-1 rounded-full transition-all duration-300 ${
								i < Math.floor(progress / 10)
									? "bg-blue-400"
									: "bg-gray-600"
							}`}
						/>
					))}
				</div>
			</div>

			{/* Spinner e Mensagem */}
			{showSpinner && (
				<div className="flex items-center space-x-3">
					<div className="relative">
						<div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-400 border-t-transparent"></div>
						<div className="absolute inset-0 rounded-full border-2 border-blue-200/30"></div>
					</div>
					<span className="text-sm text-gray-300 font-medium">
						Processando...
					</span>
				</div>
			)}

			{/* Mensagem de Status */}
			<div className="text-center">
				<div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300 border border-blue-400/30">
					<span className="w-2 h-2 bg-blue-400 rounded-full mr-2 animate-pulse"></span>
					Em andamento
				</div>
			</div>
		</div>
	);
}

