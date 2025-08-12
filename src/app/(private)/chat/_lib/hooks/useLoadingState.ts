import { useState } from "react";
import { LoadingStep, LoadingState } from "../types/loading";

export function useLoadingState(steps: LoadingStep[]) {
	const [loadingState, setLoadingState] = useState<LoadingState>({
		isLoading: false,
		message: "",
		progress: 0,
		currentStep: 0,
	});

	const startLoading = () => {
		setLoadingState({
			isLoading: true,
			message: steps[0].message,
			progress: steps[0].progress,
			currentStep: 0,
		});
	};

	const updateStep = (stepIndex: number) => {
		if (stepIndex < steps.length) {
			setLoadingState((prev) => ({
				...prev,
				currentStep: stepIndex,
				message: steps[stepIndex].message,
				progress: steps[stepIndex].progress,
			}));
		}
	};

	const updateProgress = (progress: number) => {
		setLoadingState((prev) => ({
			...prev,
			progress: Math.min(progress, 100),
		}));
	};

	const updateMessage = (message: string) => {
		setLoadingState((prev) => ({
			...prev,
			message,
		}));
	};

	const stopLoading = () => {
		setLoadingState({
			isLoading: false,
			message: "",
			progress: 0,
			currentStep: 0,
		});
	};

	return {
		...loadingState,
		startLoading,
		updateStep,
		updateProgress,
		updateMessage,
		stopLoading,
	};
}

