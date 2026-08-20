import {
	handleApiError,
	useSalaryControllerAddSalaryAdjustment,
} from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaDescription,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	RadioGroup,
	RadioGroupItem,
	Textarea,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import type { TFunction } from 'i18next';
import { PlusCircle, SaveIcon } from 'lucide-react';
import { type Dispatch, type SetStateAction, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../store/useUserDataStore';
import { z } from 'zod';

function manualAdjustmentSchema(t: TFunction) {
	return z.object({
		type: z.enum(['MANUAL_BONUS', 'MANUAL_PENALTY', 'RETRO_ADJUSTMENT'], {
			required_error: t('Majburiy maydon'),
		}),
		amount: z
			.number({ required_error: t('Majburiy maydon') })
			.positive(t("Miqdor musbat bo'lishi kerak")),
		description: z.string().optional(),
	});
}

type ManualAdjustmentSchema = z.infer<
	ReturnType<typeof manualAdjustmentSchema>
>;

const ADJUSTMENT_TYPES = [
	{ value: 'MANUAL_BONUS' as const, labelKey: 'Bonus' },
	{ value: 'MANUAL_PENALTY' as const, labelKey: 'Jarima' },
	{ value: 'RETRO_ADJUSTMENT' as const, labelKey: 'Retro tuzatish' },
];

interface ManualAdjustmentFormProps {
	readonly open: boolean;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly staff_salary_log_id: string;
	readonly staffName?: string;
	readonly onSuccess?: () => void;
}

export function ManualAdjustmentForm({
	open,
	setOpen,
	staff_salary_log_id,
	staffName,
	onSuccess,
}: ManualAdjustmentFormProps) {
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const form = useForm<ManualAdjustmentSchema>({
		resolver: zodResolver(manualAdjustmentSchema(t)),
		mode: 'onChange',
	});

	const addAdjustmentMutation = useSalaryControllerAddSalaryAdjustment({
		mutation: {
			onSuccess: () => {
				toast.success(t("Tuzatish muvaffaqiyatli qo'shildi"));
				form.reset();
				setOpen(false);
				onSuccess?.();
			},
			onError: (error) => {
				handleApiError(error);
			},
		},
	});

	const {
		control,
		formState: { isDirty, isValid },
		handleSubmit,
		reset,
	} = form;

	// Reset form when dialog closes
	useEffect(() => {
		if (!open) {
			reset();
		}
	}, [open, reset]);

	function onSubmit(values: ManualAdjustmentSchema) {
		addAdjustmentMutation.mutate({
			data: {
				staff_salary_log_id,
				type: values.type,
				amount: values.amount,
				description: values.description,
				created_by: userData?.id!,
			},
		});
	}

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: form.formState.isDirty,
		onConfirm: ({ modalState }) => {
			setOpen(modalState);
		},
	});

	return (
		<Form {...form}>
			<Credenza open={open} onOpenChange={handleStateChange}>
				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="px-4">
						<CredenzaTitle className="flex items-center gap-2">
							<PlusCircle className="h-5 w-5" />
							{t("Qo'lda tuzatish kiritish")}
						</CredenzaTitle>
						<CredenzaDescription>
							{staffName
								? t("{{name}} uchun tuzatish qo'shish", { name: staffName })
								: t("Bonus, jarima yoki retro tuzatish qo'shish")}
						</CredenzaDescription>
					</CredenzaHeader>
					<form
						onSubmit={handleSubmit(onSubmit)}
						className="flex h-full flex-col justify-around overflow-y-auto"
					>
						<div className="flex h-full flex-col gap-3 px-4 pb-3">
							<FormField
								control={control}
								name="type"
								render={({ field }) => (
									<FormItem className="space-y-3">
										<FormLabel>{t('Turi')}</FormLabel>
										<FormControl>
											<RadioGroup
												onValueChange={field.onChange}
												defaultValue={field.value}
												className="flex flex-col space-y-2"
											>
												{ADJUSTMENT_TYPES.map((type) => (
													<FormItem
														key={type.value}
														className="flex items-center space-x-3 space-y-0"
													>
														<FormControl>
															<RadioGroupItem value={type.value} />
														</FormControl>
														<FormLabel className="font-normal">{t(type.labelKey)}</FormLabel>
													</FormItem>
												))}
											</RadioGroup>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormNumberInput
								control={control}
								name="amount"
								thousandSeparator=" "
								suffix={t("so'm")}
								placeholder={t('Miqdorni kiriting')}
								label={t('Miqdori')}
							/>

							<FormField
								control={control}
								name="description"
								render={({ field }) => (
									<FormItem className="my-2 space-y-1">
										<FormLabel>{t('Izoh')}</FormLabel>
										<FormControl>
											<Textarea {...field} placeholder={t('Izohni kiriting')} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<CredenzaFooter className="sticky bottom-0 left-0 w-full border-t bg-background">
							<div className="flex w-full justify-center gap-4 p-4 align-middle">
								<CredenzaClose asChild>
									<Button type="button" variant="outline" full>
										{t('Bekor qilish')}
									</Button>
								</CredenzaClose>
								<Button
									className="w-full"
									type="submit"
									icon={<SaveIcon />}
									disabled={!isValid || !isDirty}
									loading={addAdjustmentMutation.isPending}
								>
									{t('Saqlash')}
								</Button>
							</div>
						</CredenzaFooter>
					</form>
				</CredenzaContent>
			</Credenza>
		</Form>
	);
}
