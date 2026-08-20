import {
	type AiActionType,
	handleApiError,
	useAiActionConfigControllerUpsert,
} from '@esm-front/shared';
import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	ReactSelect,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	Switch,
	Textarea,
} from '@esm-front/shared-ui';
import type { AIModelType, TBranch } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import {
	type AiActionClientConfigType,
	type AiActionConfigSchema,
	aiActionConfigSchema,
} from '../_schema';

const INHERIT = '__default__';

interface Props {
	readonly action: AiActionType;
	readonly organizationId: string;
	readonly clientConfig?: AiActionClientConfigType;
	readonly models: AIModelType[];
	readonly branches: TBranch[];
	readonly onClose: () => void;
}

export function AiActionsForm({
	action,
	organizationId,
	clientConfig,
	models,
	branches,
	onClose,
}: Props) {
	const { t } = useTranslation();
	const upsertMutation = useAiActionConfigControllerUpsert();

	// IMAGE_GENERATION must use an image-capable model — only show those.
	// Cast until `yarn orval:generate` adds IMAGE_GENERATION to the generated
	// AiActionType union (runtime value is the correct enum string regardless).
	const selectableModels =
		(action as string) === 'IMAGE_GENERATION'
			? models.filter((m) => m.can_generate_image)
			: models;

	const branchOptions = useCreateSelectOptions(branches, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const form = useForm<AiActionConfigSchema>({
		resolver: zodResolver(aiActionConfigSchema(t)),
		mode: 'onChange',
		defaultValues: {
			is_enabled: clientConfig?.is_enabled ?? true,
			branches: clientConfig?.branches ?? [],
			model_id: clientConfig?.model_id ?? null,
			extra_prompt: clientConfig?.extra_prompt ?? null,
			temperature: clientConfig?.temperature ?? null,
		},
	});

	const {
		control,
		handleSubmit,
		formState: { isDirty, isValid },
	} = form;

	function onSubmit(values: AiActionConfigSchema) {
		upsertMutation.mutate(
			{
				data: {
					organization_id: organizationId,
					action,
					branches: values.branches,
					is_enabled: values.is_enabled,
					model_id: values.model_id ?? null,
					extra_prompt: values.extra_prompt || null,
					temperature: values.temperature ?? null,
				},
			},
			{
				onSuccess: () => {
					toast.success(t('Muvaffaqiyatli saqlandi'));
					queryClient.invalidateQueries({ queryKey: ['ai-action-config'] });
					onClose();
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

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
										{t("O'chirilsa, ushbu AI amali ishlamaydi.")}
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
						name="branches"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Filiallar')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										isMulti
										isClearable
										options={branchOptions}
										placeholder={t('Barcha filiallar')}
									/>
								</FormControl>
								<FormDescription>
									{t("Bo'sh qoldirilsa, barcha filiallarga tatbiq etiladi.")}
								</FormDescription>
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="model_id"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Model')}</FormLabel>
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
											<SelectItem value={INHERIT}>
												{t('Standart (admin tanlagan)')}
											</SelectItem>
											{selectableModels.map((model) => (
												<SelectItem key={model.id} value={model.id}>
													<span>
														{model.model_name} ({model.model_version})
													</span>
													<span className="text-muted-foreground ml-2 text-xs">
														{t('1M token')}:{' '}
														{model.input_token_cost_for_1_million_tokens ?? 0}$ /{' '}
														{model.output_token_cost_for_1_million_tokens ?? 0}${' · '}
														{t('Soliq')}: {model.tax_percent ?? 0}%
													</span>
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
						name="extra_prompt"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("Qo'shimcha ko'rsatma")}</FormLabel>
								<FormControl>
									<Textarea
										value={field.value ?? ''}
										onChange={(e) =>
											field.onChange(e.target.value === '' ? null : e.target.value)
										}
										rows={6}
										placeholder={t(
											"Masalan: javoblar do'stona ohangda bo'lsin; Britaniya inglizchasidan foydalaning…",
										)}
									/>
								</FormControl>
								<FormDescription>
									{t('Asosiy promptga qo‘shiladi (uni almashtirmaydi).')}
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
										placeholder={t('Standart')}
									/>
								</FormControl>
								<FormDescription>{t('0 dan 2 gacha')}</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				<CredenzaFooter className="w-full shrink-0 border-t bg-background">
					<div className="flex w-full justify-center gap-4 p-4 align-middle">
						<CredenzaClose asChild>
							<Button
								type="reset"
								variant="outline"
								className="w-full shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>
						</CredenzaClose>
						<Button
							className="w-full"
							type="submit"
							loading={upsertMutation.isPending}
							disabled={!isValid || !isDirty}
						>
							{t('Saqlash')}
						</Button>
					</div>
				</CredenzaFooter>
			</form>
		</Form>
	);
}
