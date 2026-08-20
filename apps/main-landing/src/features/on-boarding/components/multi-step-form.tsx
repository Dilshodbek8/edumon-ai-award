'use client';

import {
	handleApiError,
	useAuthControllerSendOtp,
	useAuthControllerVerifyOtp,
	useRequestForDemoControllerCreate,
} from '@esm-front/shared';
import { Button, cn, Form, FormField } from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftIcon } from 'lucide-react';
import { useRouter } from 'nextjs-toploader/app';
import { useEffect, useRef, useState } from 'react';
import { useForm, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useMtStepFormContext } from '../contexts/multi-step-form-context';
import type { FormConfig, FormField as FormFieldType } from '../types/forms';
import {
	generateZodSchema,
	type TMultiStepZodSchema,
} from '../utils/form-validation';
import { renderField } from '../utils/render-field';
import SalesSection from './sales-section';

type DisplayFormTopButtonsProps = {
	currentStep: number;
	totalSteps: number;
	prevStep: () => void;
	goToPage: (page: number) => void;
	steps: FormConfig[];
};

const DisplayFormTopButtons = ({
	currentStep,
	prevStep,
	steps,
	goToPage,
}: DisplayFormTopButtonsProps) => {
	return (
		<div className="relative bottom-10 flex w-full flex-wrap items-center justify-center gap-3 text-center md:flex-nowrap md:gap-5">
			{currentStep > 0 && (
				<ArrowLeftIcon onClick={prevStep} className="h-5 w-10 cursor-pointer" />
			)}
			{steps.map((step, index) => (
				<Button
					key={step.title}
					size="md"
					type="button"
					disabled={index > currentStep}
					onClick={() => goToPage(index)}
					className={cn('h-2 w-20 bg-primary md:w-32')}
				/>
			))}
		</div>
	);
};

type MultiStepFormProps = {
	formConfig: FormConfig[];
};

const MultiStepForm = ({ formConfig }: MultiStepFormProps) => {
	const { isPending, mutate } = useRequestForDemoControllerCreate();
	const { currentStep, prevStep, nextStep, updateFormData, formData, goToPage } =
		useMtStepFormContext();
	const router = useRouter();
	const [isLastStepComplete, setIsLastStepComplete] = useState(false);
	const sendPhoneMutation = useAuthControllerSendOtp();
	const verifyOtpMutation = useAuthControllerVerifyOtp();

	const totalSteps: number = formConfig.length;
	const isLastStep: boolean = currentStep === totalSteps - 1;

	const defaultValues = Object.assign(
		{},
		...formConfig.map((f) => f.defaultValues),
	);

	const schema = generateZodSchema(formConfig[currentStep]?.fields);

	const form = useForm<TMultiStepZodSchema>({
		resolver: zodResolver(schema),
		defaultValues,
		mode: 'onSubmit',
	});

	const { t } = useTranslation();

	const {
		formState: { isSubmitted },
	} = form;

	// Update form data on steps change
	useEffect(() => {
		if (isSubmitted) {
			updateFormData(form.getValues());
		}
	}, [currentStep, isSubmitted]);

	const handleSubmit = (values: TMultiStepZodSchema) => {
		updateFormData(values);

		if (currentStep + 1 < 6) {
			nextStep();
		}

		if (currentStep === 5 && values?.phoneNumber) {
			sendPhoneMutation.mutateAsync(
				{
					data: {
						phone: values.phoneNumber as unknown as string,
					},
				},
				{
					onSuccess: () => {
						nextStep();
						toast.success(t('Phone number sent successfully enter the code'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		}

		if (currentStep === 6 && formData?.code)
			verifyOtpMutation.mutateAsync(
				{
					data: {
						phone: formData.phoneNumber as string,
						code: formData.code as string,
					},
				},
				{
					onSuccess: () => {
						toast.success(t('Code verified successfully'));
						isLastStepComplete();
						setIsLastStepComplete(true);
					},
					onError: (err) => handleApiError(err),
				},
			);

		function isLastStepComplete() {
			if (isLastStep) {
				mutate(
					{
						data: {
							first_name: formData.firstName,
							last_name: formData.lastName,
							is_approved: false,
							number_of_students: formData.providersCount,
							org_name: formData.businessName,
							slot_id: formData.slotId,
							org_type: formData.org_type,
							phone: formData.phoneNumber,
						},
					},
					{
						onSuccess: () => {
							router.push('/complete-steps');
							toast.success('Successfully onboarded');
						},
						onError: (err) => {
							setIsLastStepComplete(false);
							handleApiError(err);
						},
					},
				);
			}
		}
	};

	return (
		<div className="relative flex xl:h-[calc(100vh-110px)] h-fit w-full flex-col items-center justify-center">
			<AnimatePresence mode="wait">
				<div key={currentStep} className="w-full p-5 md:p-0">
					<Form {...form}>
						<motion.form
							initial={{ opacity: 0, x: 50 }}
							animate={{ opacity: 1, x: 0 }}
							exit={{ opacity: 0, x: -50 }}
							onSubmit={form.handleSubmit(handleSubmit)}
							className="mx-auto w-full xl:max-w-screen-lg max-w-full"
						>
							<div className="flex flex-col items-center md:justify-center justify-evenly md:gap-5 gap-2 md:flex-row h-full">
								{currentStep === 0 && <SalesSection />}
								<div className="w-full flex flex-col gap-2">
									{currentStep !== 0 && (
										<DisplayFormTopButtons
											steps={formConfig}
											currentStep={currentStep}
											prevStep={prevStep}
											goToPage={goToPage}
											totalSteps={formConfig.length}
										/>
									)}
									<DisplayFormHeader
										currentStep={currentStep}
										title={`${formConfig[currentStep]?.title}`}
										description={`${formConfig[currentStep]?.description}`}
									/>
									<MultiStepFields
										currentStep={currentStep}
										fields={formConfig[currentStep]?.fields}
									/>
									<div className="flex items-center justify-center">
										<Button
											size="lg"
											loading={
												isPending ||
												sendPhoneMutation.isPending ||
												verifyOtpMutation.isPending
											}
											className={cn(
												'flex w-full flex-col items-center justify-center rounded-full max-w-md mx-auto',
												{
													'max-w-xs': currentStep !== 0,
												},
											)}
											disabled={isLastStepComplete}
											type="submit"
											variant="default"
										>
											{t('Keyingi')}
										</Button>
									</div>
								</div>
							</div>
						</motion.form>
					</Form>
				</div>
			</AnimatePresence>
		</div>
	);
};

interface DisplayFormHeaderProps {
	title: string;
	description: string;
	currentStep: number;
}
function DisplayFormHeader({
	title,
	description,
	currentStep,
}: DisplayFormHeaderProps) {
	return (
		<header
			className={cn(
				'md:py-5 py-2',
				currentStep !== 0 ? 'px-4 text-center' : 'text-left',
			)}
		>
			<h1 className="space-y-3 font-medium text-xl">{title}</h1>
			<p className="text-muted-foreground">{description}</p>
		</header>
	);
}

export default MultiStepForm;

function MultiStepFields({
	fields,
	currentStep,
}: {
	fields: FormFieldType[];
	currentStep: number;
}) {
	const form = useFormContext();
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const node = containerRef.current;
		if (!node) return;

		const focusFirstInput = () => {
			const target = node.querySelector<HTMLElement>(
				'input:not([type="hidden"]):not([disabled]), textarea:not([disabled])',
			);
			target?.focus();
		};

		const id = window.setTimeout(focusFirstInput, 120);
		return () => window.clearTimeout(id);
	}, [currentStep]);

	return (
		<div ref={containerRef} className="w-full space-y-4">
			{fields?.map((field) => {
				return (
					<div
						key={field.id}
						className={cn('w-full max-w-full md:max-w-lg', {
							'mx-auto': currentStep !== 0,
						})}
					>
						<FormField
							key={field.name}
							control={form.control}
							name={field.name}
							render={({ field: controllerField }) =>
								renderField(field, controllerField)
							}
						/>
					</div>
				);
			})}
		</div>
	);
}
