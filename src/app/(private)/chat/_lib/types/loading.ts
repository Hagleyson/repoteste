export interface LoadingStep {
	message: string;
	progress: number;
}

export interface LoadingState {
	isLoading: boolean;
	message: string;
	progress: number;
	currentStep: number;
}

