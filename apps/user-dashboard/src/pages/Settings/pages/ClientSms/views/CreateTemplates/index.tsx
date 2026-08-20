import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	type SmsTemplatePlaceholders,
	SmsTemplateType,
	useOrganizationControllerGetAllBranchesByOrgId,
	useSmsTemplatesControllerGetSingleSmsTemplate,
} from '@esm-front/shared';
import {
	Button,
	DynamicBreadcrumbs,
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	ReactSelect,
	Switch,
	Textarea,
	ToggleBranchSelection,
	cn,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { TBranch, TemplatesType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import {
	BriefcaseIcon,
	GripVerticalIcon,
	RefreshCwIcon,
	SaveIcon,
	UserIcon,
	UserRoundSearchIcon,
	UsersIcon,
} from 'lucide-react';
import { type DragEvent, useCallback, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PlaceholderVars from './components/placeholder-vars';
import { useClientSMSHandler } from './hooks/use-client-sms-handler';
import { parseAsString, useQueryState } from 'nuqs';
import { type TemplatesFormSchemeType, templatesSchema } from './schema';

export default function SmsTemplatesCreate() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { userData } = useUserStore();

	const form = useForm<TemplatesFormSchemeType>({
		resolver: zodResolver(templatesSchema(t)),
		mode: 'onChange',
		defaultValues: {
			template_text: '',
			branches: [userData?.active_branch_id],
			placeholders: [],
			sms_template_type: 'GROUP' as TemplatesFormSchemeType['sms_template_type'],
			send_to_sms_provider: false,
		},
	});

	const {
		setValue,
		reset,
		control,
		handleSubmit,
		formState: { isDirty, isValidating },
	} = form;

	const placeholders = useWatch({ control, name: 'placeholders' });
	const sendToSmsProvider = useWatch({ control, name: 'send_to_sms_provider' });
	const templateText = useWatch({ control, name: 'template_text' });

	const handleOnDrag = useCallback((event: DragEvent, optionType: string) => {
		event.dataTransfer.setData('suggests', optionType);
	}, []);

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) navigate('/settings?current=auto-sms&inner=sms-templates');
		},
	});

	const {
		data,
		isLoading,
		refetch: refetchBranches,
	} = useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
		userData?.active_org_id!,
		{
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: ['organization/branches-by-org'],
			},
		},
	);

	const branchOptions = useCreateSelectOptions(data || [], {
		labelKey: 'name',
		valueKey: 'id',
	});

	const handleOnDrop = useCallback(
		(e: DragEvent<HTMLTextAreaElement>) => {
			e.preventDefault();
			e.stopPropagation();

			const optionValue = e.dataTransfer.getData('suggests');
			if (!optionValue) return;

			const textarea = e.target as HTMLTextAreaElement;
			const currentText = templateText || '';

			// Get cursor position or drop position
			let cursorPosition = textarea.selectionStart;

			// For drop events, we need to calculate the position based on mouse coordinates
			if (e.type === 'drop') {
				const rect = textarea.getBoundingClientRect();
				const x = e.clientX - rect.left;
				const y = e.clientY - rect.top;

				// This is a simplified calculation - you might need to adjust based on your font metrics
				const lineHeight =
					Number.parseInt(getComputedStyle(textarea).lineHeight) || 20;
				const charWidth = 8; // Approximate character width

				const line = Math.floor(y / lineHeight);
				const col = Math.floor(x / charWidth);

				// Count lines and characters to find the actual position
				const lines = currentText.split('\n');
				let pos = 0;
				for (let i = 0; i < line && i < lines.length; i++) {
					pos += lines[i].length + 1; // +1 for the newline character
				}
				pos = Math.min(pos + col, currentText.length);
				cursorPosition = pos;
			}

			const before = currentText.substring(0, cursorPosition);
			const after = currentText.substring(cursorPosition);
			const inserted = `{${optionValue}}`; // Added curly braces for placeholder syntax
			const newText = `${before}${inserted}${after}`;

			const currentPlaceholders = placeholders || [];

			// Add to placeholders if not already included
			if (!currentPlaceholders.includes(optionValue as SmsTemplatePlaceholders)) {
				setValue(
					'placeholders',
					[...currentPlaceholders, optionValue as SmsTemplatePlaceholders],
					{
						shouldDirty: true,
					},
				);
			}

			setValue('template_text', newText, { shouldDirty: true });

			// Focus and set cursor position after the inserted placeholder
			setTimeout(() => {
				textarea.focus();
				const newPos = cursorPosition + inserted.length;
				textarea.setSelectionRange(newPos, newPos);
			}, 0);
		},
		[placeholders, setValue],
	);

	const handleOnDragOver = useCallback((event: DragEvent) => {
		event?.preventDefault();
	}, []);

	const [id] = useQueryState('id', parseAsString);

	const isEdit = id;

	const { data: templateData, isLoading: templateLoading } =
		useSmsTemplatesControllerGetSingleSmsTemplate<TemplatesType>(isEdit!, {
			query: {
				enabled: !!isEdit,
			},
		});

	useEffect(() => {
		if (isEdit) {
			reset({
				sms_template_type: templateData?.sms_template_type,
				template_text: templateData?.template_text,
				full_text_for_provider_moderation:
					templateData?.full_text_for_provider_moderation,
				placeholders: templateData?.placeholders?.map(
					(el) => el,
				) as SmsTemplatePlaceholders[],
				branches: templateData?.branches,
				send_to_sms_provider: templateData?.send_to_sms_provider,
			});
		}
	}, [isEdit, templateData]);

	const { onSubmit, isSubmitting } = useClientSMSHandler();

	const templateTypeIcons: Record<string, typeof UsersIcon> = {
		[SmsTemplateType.GROUP]: UsersIcon,
		[SmsTemplateType.STUDENT]: UserIcon,
		[SmsTemplateType.STAFF]: BriefcaseIcon,
		[SmsTemplateType.LEAD]: UserRoundSearchIcon,
	};

	const templateTypeLabels: Record<string, string> = {
		[SmsTemplateType.GROUP]: t('Guruh'),
		[SmsTemplateType.STUDENT]: t('Talaba'),
		[SmsTemplateType.STAFF]: t('Xodim'),
		[SmsTemplateType.LEAD]: t('Mijoz'),
	};

	const smsTemplatesType = Object.values(SmsTemplateType).map((el) => {
		return {
			label: templateTypeLabels[el] || el,
			icon: templateTypeIcons[el] || UsersIcon,
			value: el,
		};
	});

	if (templateLoading) {
		return <FullScreenLoader />;
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Sms shablonlari'),
							link: '/settings?current=auto-sms&inner=sms-templates',
						},
						{
							title: isEdit
								? t('Shablonni tahrirlash')
								: t("Yangi sms shablon qo'shish"),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Form {...form}>
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex flex-col gap-6 px-4 pb-8"
				>
					{/* Page Header */}
					<div className="flex items-center justify-between">
						<h2 className="text-lg font-semibold tracking-tight">
							{isEdit ? t('Shablonni tahrirlash') : t('Yangi shablon yaratish')}
						</h2>
						<Button
							icon={<RefreshCwIcon className="h-4 w-4" />}
							variant="ghost"
							size="sm"
							type="button"
							loading={isValidating}
							disabled={!isDirty}
							onClick={() => form.reset({}, { keepDefaultValues: true })}
						>
							{t('Tozalash')}
						</Button>
					</div>

					{/* Section 1: Template Type */}
					<div className="space-y-3">
						<FormField
							control={control}
							name="sms_template_type"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel isRequired>{t('SMS turi')}</FormLabel>
									<FormControl>
										<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
											{smsTemplatesType?.map((smsTemplateType) => {
												const isSelected = field.value === smsTemplateType.value;
												const Icon = smsTemplateType.icon;
												return (
													<button
														type="button"
														className={cn(
															'group relative flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 transition-all',
															isSelected
																? 'border-primary bg-primary/5 shadow-sm shadow-primary/10'
																: 'border-border/60 hover:border-border hover:bg-muted/30',
														)}
														onClick={() => field.onChange(smsTemplateType.value)}
														key={smsTemplateType.value}
													>
														<div
															className={cn(
																'flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
																isSelected
																	? 'bg-primary text-primary-foreground'
																	: 'bg-muted text-muted-foreground group-hover:bg-muted/80',
															)}
														>
															<Icon className="h-5 w-5" />
														</div>
														<span
															className={cn(
																'text-sm font-medium',
																isSelected
																	? 'text-primary'
																	: 'text-muted-foreground group-hover:text-foreground',
															)}
														>
															{smsTemplateType.label}
														</span>
														{isSelected && (
															<div className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-background bg-primary" />
														)}
													</button>
												);
											})}
										</div>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					{/* Section 2: Placeholders */}
					<PlaceholderVars handleOnDrag={handleOnDrag} />

					{/* Section 3: Template Text */}
					<div className="space-y-4">
						<div className="flex items-center gap-2 rounded-lg border border-dashed border-primary/30 bg-primary/5 px-3 py-2">
							<GripVerticalIcon className="h-4 w-4 text-primary/60" />
							<p className="text-xs text-primary/80">
								{t(
									'Shablon matnida belgilarga qo\u2019shish uchun {belgi} ni shablon matniga tashlang',
								)}
							</p>
						</div>

						<FormField
							name="template_text"
							control={control}
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel isRequired htmlFor="template_text">
										{t('Shablon matni')}
									</FormLabel>
									<FormControl>
										<Textarea
											onDrop={handleOnDrop}
											id="template_text"
											placeholder={t('Shablon matnini kiriting')}
											onDragOver={handleOnDragOver}
											className="min-h-[120px]"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Provider Toggle */}
						<FormField
							control={form.control}
							name="send_to_sms_provider"
							render={({ field }) => (
								<FormItem className="flex w-full flex-row items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-4">
									<div className="space-y-0.5">
										<FormLabel htmlFor="send_to_sms_provider">
											{t('Shablonni sms providerga yuborish')}
										</FormLabel>
										<FormDescription>
											{t('Agarda belgilansa shablon matnini sms providerga yuboriladi')}
										</FormDescription>
									</div>
									<FormControl>
										<Switch
											id="send_to_sms_provider"
											checked={field.value}
											onCheckedChange={field.onChange}
										/>
									</FormControl>
								</FormItem>
							)}
						/>

						{sendToSmsProvider && (
							<FormField
								control={control}
								name="full_text_for_provider_moderation"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel isRequired htmlFor="full_text_for_provider_moderation">
											{t('Provayder moderatsiyasi')}
										</FormLabel>
										<FormControl>
											<Textarea
												placeholder={t('Provayder moderatsiyasi')}
												id="full_text_for_provider_moderation"
												className="w-full min-h-[100px]"
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}
					</div>

					{/* Section 4: Branch Selection */}
					<FormField
						control={control}
						name="branches"
						render={({ field }) => (
							<FormItem className="w-full space-y-1">
								<FormLabel isRequired htmlFor="branches">
									{t('Filial')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										options={branchOptions}
										isSearchable={true}
										isLoading={isLoading}
										isClearable={true}
										id="branches"
										refetchAfterRedirect={refetchBranches}
										createURL="/branches"
										isMulti
										menuPlacement="top"
										placeholder={t('Filialarni tanlang')}
									/>
								</FormControl>
								<ToggleBranchSelection field={field} options={branchOptions} />
								<FormMessage />
							</FormItem>
						)}
					/>

					{/* Footer Actions */}
					<div className="flex items-center justify-end gap-3 border-t border-border/40 pt-5">
						<Button
							onClick={() => handleStateChange(false)}
							type="button"
							disabled={isSubmitting}
							variant="outline"
						>
							{t('Bekor qilish')}
						</Button>
						<Button
							disabled={isSubmitting}
							loading={isSubmitting}
							icon={<SaveIcon className="h-4 w-4" />}
						>
							{t('Saqlash')}
						</Button>
					</div>
				</form>
			</Form>
		</>
	);
}
