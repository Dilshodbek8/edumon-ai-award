'use client';

import { createContext, useContext, useState } from 'react';

type MtStepFormContextType = {
	currentStep: number;
	nextStep: () => void;
	prevStep: () => void;
	formData: { [key: string]: any };
	updateFormData: (data: { [key: string]: any }) => void;
	goToPage: (page: number) => void;
};

const MtStepFormContext = createContext<MtStepFormContextType | undefined>(
	undefined,
);

type MtStepFormProviderProps = {
	children: React.ReactNode;
};

export const MtStepFormProvider = ({ children }: MtStepFormProviderProps) => {
	const [currentStep, setCurrentStep] = useState(0);
	const [formData, setFormData] = useState<{ [key: string]: any }>({});

	const nextStep = () => setCurrentStep((prev) => prev + 1);

	const prevStep = () => {
		setCurrentStep((prev) => {
			if (prev === 0) return 0;
			return prev - 1;
		});
	};

	const updateFormData = (data: { [key: string]: any }) =>
		setFormData((prev) => ({ ...prev, ...data }));

	function goToPage(page: number) {
		setCurrentStep(page);
	}

	return (
		<MtStepFormContext.Provider
			value={{
				currentStep,
				nextStep,
				prevStep,
				goToPage,
				formData,
				updateFormData,
			}}
		>
			{children}
		</MtStepFormContext.Provider>
	);
};

export const useMtStepFormContext = (): MtStepFormContextType => {
	const context = useContext(MtStepFormContext);
	if (context === undefined) {
		throw new Error(
			'useMtStepFormContext must be used within a MtStepFormProvider',
		);
	}
	return context;
};
