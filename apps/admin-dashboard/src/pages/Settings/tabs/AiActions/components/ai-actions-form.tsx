import {
	handleApiError,
	useAiActionDefaultsControllerReset,
	useAiActionDefaultsControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaFooter,
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	Switch,
	Textarea,
} from '@esm-front/shared-ui';
import type { AIModelType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import {
	aiActionDefaultSchema,
	type AiActionDefaultSchema,
	type AiActionDefaultType,
} from '../schema';

const INHERIT = '__default__';

interface Props {
	readonly actionDefault: AiActionDefaultType;
	readonly models: AIModelType[];
	readonly onClose: () => void;
}

const AiActionsForm = ({ actionDefault, models, onClose }: Props) => {
	const { t } = useTranslation();

	// IMAGE_GENERATION must use an image-capable model — only show those.
	const selectableModels =
		actionDefault.action === 'IMAGE_GENERATION'
			? models.filter((m) => m.can_generate_image)
			: models;

	const updateMutation = useAiActionDefaultsControllerUpdate();
	const resetMutation = useAiActionDefaultsControllerReset();

	const form = useForm<AiActionDefaultSchema>({
		resolver: zodResolver(aiActionDefaultSchema(t)),
		mode: 'onChange',
		defaultValues: {
			system_prompt: actionDefault.system_prompt ?? '',
			model_id: actionDefault.model_id,
			temperature: actionDefault.temperature,
			max_tokens: actionDefault.max_tokens,
			is_enabled: actionDefault.is_enabled,
		},
	});

	const {
		control,
		handleSubmit,
		formState: { isDirty, isValid },
	} = form;

	function onSubmit(values: AiActionDefaultSchema) {
		updateMutation.mutate(
			{
				action: actionDefault.action,
				data: {
					system_prompt: values.system_prompt,
					model_id: values.model_id ?? null,
					temperature: values.temperature ?? null,
					max_tokens: values.max_tokens ?? null,
					is_enabled: values.is_enabled,
				},
			},
			{
				onSuccess: () => {
					toast.success(t('Muvaffaqiyatli yangilandi'));
					queryClient.invalidateQueries({ queryKey: ['ai-action-defaults'] });
					onClose();
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	function onReset() {
		resetMutation.mutate(
			{ action: actionDefault.action },
			{
				onSuccess: () => {
					toast.success(t('Standart holatga qaytarildi'));
					queryClient.invalidateQueries({ queryKey: ['ai-action-defaults'] });
					onClose();
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	const isPending = updateMutation.isPending || resetMutation.isPending;

	return (
		<Form {...form}>
			<form
				onSubmit={handleSubmit(onSubmit)}
				className="flex min-h-0 flex-1 flex-col"
			>
				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 pt-1">
					<FormField
						control={control}
						name="is_enabled"
						render={({ field }) => (
							<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
								<div className="space-y-0.5">
									<FormLabel>{t('Yoqilgan')}</FormLabel>
									<FormDescription>
										{t("O'chirilsa, ushbu AI amali butun platforma uchun ishlamaydi.")}
									</FormDescription>
								</div>
								<FormControl>
									<Switch checked={field.value} onCheckedChange={field.onChange} />
								</FormControl>
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="model_id"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Standart model')}</FormLabel>
								<FormControl>
									<Select
										value={field.value ?? INHERIT}
										onValueChange={(value) =>
											field.onChange(value === INHERIT ? null : value)
										}
									>
										<SelectTrigger>
											<SelectValue placeholder={t('Modelni tanlang')} />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value={INHERIT}>{t('Tizim standart modeli')}</SelectItem>
											{selectableModels.map((model) => (
												<SelectItem key={model.id} value={model.id}>
													{model.model_name} ({model.model_version})
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="system_prompt"
						render={({ field }) => (
							<FormItem>
								<FormLabel isRequired>{t('Tizim prompti')}</FormLabel>
								<FormControl>
									<Textarea {...field} rows={12} placeholder={t('Promptni kiriting')} />
								</FormControl>
								<FormDescription>
									{t(
										"Faqat ko'rsatma va rol matni. Dinamik ma'lumotlar (mavzu, son va h.k.) kod tomonidan qo'shiladi.",
									)}
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="temperature"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Temperatura')}</FormLabel>
								<FormControl>
									<Input
										type="number"
										step="0.1"
										min={0}
										max={2}
										value={field.value ?? ''}
										onChange={(e) =>
											field.onChange(e.target.value === '' ? null : Number(e.target.value))
										}
										placeholder={t('Standart (modeldagi)')}
									/>
								</FormControl>
								<FormDescription>{t('0 dan 2 gacha')}</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="max_tokens"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Maksimal tokenlar')}</FormLabel>
								<FormControl>
									<Input
										type="number"
										step="1"
										min={1}
										value={field.value ?? ''}
										onChange={(e) =>
											field.onChange(e.target.value === '' ? null : Number(e.target.value))
										}
										placeholder={t('Cheklanmagan')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				<CredenzaFooter className="w-full shrink-0 border-t bg-background">
					<div className="flex w-full justify-between gap-4 p-4 align-middle">
						<Button
							onClick={onReset}
							type="button"
							variant="outline"
							loading={resetMutation.isPending}
							className="shadow-none hover:bg-background"
						>
							{t('Standart holatga qaytarish')}
						</Button>
						<div className="flex gap-2">
							<Button
								onClick={onClose}
								type="reset"
								variant="outline"
								className="shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>
							<Button
								disabled={!isValid || !isDirty}
								loading={isPending}
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</div>
				</CredenzaFooter>
			</form>
		</Form>
	);
};

export default AiActionsForm;
