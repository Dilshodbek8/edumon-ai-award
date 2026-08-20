import {
	ClientAutoSmsSendingType,
	ClientAutoSmsTemplatesStatus,
	handleApiError,
	SMSProviders,
	useClientAutoSmsTemplatesControllerCreateClientAutoSmsTemplate,
	useClientAutoSmsTemplatesControllerGetClientAutoSmsTemplates,
	useClientAutoSmsTemplatesControllerUpdateClientAutoSmsTemplate,
	useSmsTemplatesControllerGetSmsTemplatesByFilter,
	type CreateClientAutoSmsTemplatesDto,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	cn,
	EmptyPlaceholder,
	Form,
	FormControl,
	FormField,
	FormItem,
	FullScreenLoader,
	ScrollArea,
	Textarea,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	AutoSmsTemplatesType,
	TemplatesType,
} from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { MessageSquareText, Pencil, SmilePlusIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { clientSmsTemplates } from '../../constants';
import {
	autoSmsTemplateSchema,
	type AutoSmsTemplateSchemaType,
} from '../../schema/auto-sms-template-schema';
import { useSmsIntegrationStore } from '../../store/eskiz-sms-integration';
import PlaceholderItem from './components/placeholder-item';
import { TemplateCard } from './components/template-card';

export default function AutoSMSForm() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { page, take } = usePagination();
	const [isEdit, setIsEdit] = useState(false);
	const smsIntegration = useSmsIntegrationStore((state) => state.integrations);
	const suggestionRef = useRef<HTMLTextAreaElement | null>(null);
	const [selectedTemplate, setSelectedTemplate] = useState<string>('');
	const [templateStates, setTemplateStates] = useState<
		Record<string, { status: boolean; type: ClientAutoSmsSendingType }>
	>({});

	const clientSmsTemplatesOptions = clientSmsTemplates(t);
	const hasEskizIntegration = smsIntegration?.some(
		(integration) => integration.provider === SMSProviders.ESKIZ,
	);

	const { data: smsTemplates, isLoading } =
		useSmsTemplatesControllerGetSmsTemplatesByFilter<APIResponse<TemplatesType>>(
			{ creator_type: 'ADMINISTRATION' },
			{
				request: { params: { page, take } },
				query: { queryKey: ['sms-templates'] },
			},
		);

	const { data: autoSmsTemplates, isLoading: isAutoSmsTemplateLoading } =
		useClientAutoSmsTemplatesControllerGetClientAutoSmsTemplates<
			AutoSmsTemplatesType[]
		>(
			{
				organization_id: userData?.active_org_id!,
				branch_id: userData?.active_branch_id!,
			},
			{
				query: {
					enabled: !!userData?.active_org_id,
					queryKey: ['client-auto-sms-templates'],
				},
			},
		);

	const { mutate: createClientAutoSmsTemplate, isPending: isCreating } =
		useClientAutoSmsTemplatesControllerCreateClientAutoSmsTemplate({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['client-auto-sms-templates'],
					});
					toast.success(t('Muvaffaqiyatli yaratildi'));
				},
				onError: (err: unknown) => handleApiError(err),
			},
		});

	const { mutate: updateClientAutoSmsTemplate, isPending: isUpdating } =
		useClientAutoSmsTemplatesControllerUpdateClientAutoSmsTemplate({
			mutation: {
				onSuccess: () => {
					toast.success(t('Muvaffaqiyatli yangilandi'));
					queryClient.invalidateQueries({
						queryKey: ['client-auto-sms-templates'],
					});
				},
				onError: (err: unknown) => handleApiError(err),
			},
		});

	const form = useForm<AutoSmsTemplateSchemaType>({
		resolver: zodResolver(autoSmsTemplateSchema(t)),
		defaultValues: {
			type: undefined,
			status: ClientAutoSmsTemplatesStatus.DISABLED,
			template_text: '',
			full_text_for_provider_moderation: '',
		},
	});

	const fields = useWatch({ control: form.control });
	const selectedTemplateObj = smsTemplates?.data?.find(
		(template) => template.id === selectedTemplate,
	);
	const selectedTemplateLabel = clientSmsTemplatesOptions.find(
		(option) => option.value === selectedTemplateObj?.type,
	)?.label;

	useEffect(() => {
		if (autoSmsTemplates && smsTemplates?.data) {
			const initialStates: typeof templateStates = {};
			smsTemplates.data.forEach((template) => {
				const autoTemplate = autoSmsTemplates.find(
					(t) => t.template_id === template.id,
				);
				initialStates[template.id] = {
					status: autoTemplate?.status === ClientAutoSmsTemplatesStatus.ENABLED,
					type: autoTemplate?.type as ClientAutoSmsSendingType,
				};
				if (autoTemplate) {
					form.setValue('type', autoTemplate.type as ClientAutoSmsSendingType);
					form.setValue(
						'status',
						autoTemplate.status === ClientAutoSmsTemplatesStatus.ENABLED
							? ClientAutoSmsTemplatesStatus.ENABLED
							: ClientAutoSmsTemplatesStatus.DISABLED,
					);
					form.setValue('template_text', autoTemplate.template_text);
					form.setValue(
						'full_text_for_provider_moderation',
						autoTemplate.full_text_for_provider_moderation,
					);
				}
			});
			setTemplateStates(initialStates);
		}
	}, [autoSmsTemplates, smsTemplates?.data]);

	const handleTemplateChange = (templateId: string) => {
		setSelectedTemplate(templateId);
		setIsEdit(false);
		const template = smsTemplates?.data?.find((t) => t.id === templateId);
		const selectedAutoTemplate = autoSmsTemplates?.find(
			(t) => t.template_id === templateId,
		);
		form.setValue('type', selectedAutoTemplate?.type as ClientAutoSmsSendingType);
		form.setValue(
			'status',
			selectedAutoTemplate?.status === ClientAutoSmsTemplatesStatus.ENABLED
				? ClientAutoSmsTemplatesStatus.ENABLED
				: ClientAutoSmsTemplatesStatus.DISABLED,
		);
		form.setValue(
			'template_text',
			selectedAutoTemplate?.template_text || template?.template_text,
		);
		form.setValue(
			'full_text_for_provider_moderation',
			selectedAutoTemplate?.full_text_for_provider_moderation ||
				template?.full_text_for_provider_moderation,
		);
	};

	const updateTemplateState = (
		templateId: string,
		status: boolean,
		type: ClientAutoSmsSendingType,
	) => {
		try {
			setTemplateStates((prev) => ({
				...prev,
				[templateId]: { ...prev[templateId], status, type },
			}));

			const existingAutoTemplate = autoSmsTemplates?.find(
				(t) =>
					t.template_id === templateId &&
					t.organization_id === userData?.active_org_id,
			);
			const smsTemplate = smsTemplates?.data?.find((t) => t.id === templateId);

			const payload: CreateClientAutoSmsTemplatesDto = {
				type,
				status: status
					? ClientAutoSmsTemplatesStatus.ENABLED
					: ClientAutoSmsTemplatesStatus.DISABLED,
				organization_id: userData?.active_org_id!,
				template_id: templateId,
				full_text_for_provider_moderation:
					existingAutoTemplate?.full_text_for_provider_moderation ||
					smsTemplate?.full_text_for_provider_moderation ||
					'',
				template_text:
					existingAutoTemplate?.template_text || smsTemplate?.template_text || '',
			};

			if (existingAutoTemplate) {
				updateClientAutoSmsTemplate({ id: existingAutoTemplate.id, data: payload });
			} else {
				createClientAutoSmsTemplate({ data: payload });
			}
		} catch (error) {
			handleApiError(error);
			setTemplateStates((prev) => ({
				...prev,
				[templateId]: {
					status: !status,
					type: prev[templateId]?.type || ClientAutoSmsSendingType.TELEGRAM,
				},
			}));
		}
	};

	const handleSwitchToggle = async (templateId: string, checked: boolean) => {
		const currentType =
			templateStates[templateId]?.type || ClientAutoSmsSendingType.TELEGRAM;
		await updateTemplateState(templateId, checked, currentType);
	};

	const handleTypeChange = async (
		templateId: string,
		type: ClientAutoSmsSendingType,
	) => {
		const currentStatus = templateStates[templateId]?.status || false;
		await updateTemplateState(templateId, currentStatus, type);
	};

	const handleDropOver = (e: React.DragEvent<HTMLTextAreaElement>) => {
		e.preventDefault();
		const placeholder = e.dataTransfer.getData('placeholder');
		if (!placeholder) return;
		const textarea = e.target as HTMLTextAreaElement;
		const cursorPosition = textarea.selectionStart || 0;
		const newText = [
			textarea.value.substring(0, cursorPosition),
			placeholder,
			textarea.value.substring(cursorPosition),
		].join(' ');
		textarea.value = newText;
		textarea.focus();
		textarea.setSelectionRange(
			cursorPosition + placeholder.length + 1,
			cursorPosition + placeholder.length + 1,
		);
		form.setValue('template_text', newText);
	};

	const onSubmit = (data: AutoSmsTemplateSchemaType) => {
		const selectedAutoTemplate = autoSmsTemplates?.find(
			(t) => t.template_id === selectedTemplateObj?.id,
		);
		const currentStatus = templateStates[selectedTemplate]?.status;
		const currentType =
			templateStates[selectedTemplate]?.type || ClientAutoSmsSendingType.TELEGRAM;

		const payload: CreateClientAutoSmsTemplatesDto = {
			type: currentType,
			status: currentStatus
				? ClientAutoSmsTemplatesStatus.ENABLED
				: ClientAutoSmsTemplatesStatus.DISABLED,
			organization_id: userData?.active_org_id!,
			template_id: selectedTemplateObj?.id!,
			full_text_for_provider_moderation: data.full_text_for_provider_moderation!,
			template_text: data.template_text!,
		};

		if (selectedAutoTemplate) {
			updateClientAutoSmsTemplate({ id: selectedAutoTemplate.id, data: payload });
		} else {
			createClientAutoSmsTemplate({ data: payload });
		}
	};

	if (isLoading || isAutoSmsTemplateLoading) {
		return <FullScreenLoader />;
	}

	if (!smsTemplates?.data?.length) {
		return (
			<EmptyPlaceholder>
				<EmptyPlaceholder.Icon icon={<SmilePlusIcon />} />
				<EmptyPlaceholder.Title>
					{t("SMS shablonlari ro'yhati mavjud emas")}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t('hali hech qanday SMS shabloni yaratilmagan')}
				</EmptyPlaceholder.Description>
			</EmptyPlaceholder>
		);
	}

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
				<div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(280px,38%)_1fr]">
					<aside className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card/40 p-4 backdrop-blur-sm">
						<header className="flex items-baseline justify-between">
							<h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
								{t('SMS shablonlari')}
							</h3>
							<span className="text-[11px] text-muted-foreground">
								{smsTemplates.data.length} {t('ta')}
							</span>
						</header>
						<ScrollArea className="max-h-[calc(100vh-14rem)]">
							<div className="flex flex-col gap-2 pr-2">
								{smsTemplates.data.map((template) => (
									<TemplateCard
										key={template.id}
										template={template}
										selectedTemplate={selectedTemplate}
										handleTemplateChange={handleTemplateChange}
										handleTypeChange={handleTypeChange}
										handleSwitchToggle={handleSwitchToggle}
										templateStates={templateStates}
										hasEskizIntegration={hasEskizIntegration || false}
									/>
								))}
							</div>
						</ScrollArea>
					</aside>

					<section className="rounded-xl border border-border/60 bg-card/40 backdrop-blur-sm">
						{!selectedTemplate ? (
							<div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 px-6 py-10 text-center">
								<div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border/60 bg-background/60">
									<MessageSquareText className="h-5 w-5 text-muted-foreground" />
								</div>
								<div className="flex flex-col gap-1">
									<p className="text-sm font-medium text-foreground">
										{t('Tahrirlash uchun shablon tanlang')}
									</p>
									<p className="text-xs text-muted-foreground">
										{t('Chap tomondan SMS shablonini tanlang va matnini sozlang')}
									</p>
								</div>
							</div>
						) : (
							<div className="flex flex-col gap-5 p-5">
								<header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-4">
									<div className="flex flex-col gap-0.5">
										<span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
											{t('Tahrirlanmoqda')}
										</span>
										<h3 className="text-lg font-medium text-foreground">
											{selectedTemplateLabel}
										</h3>
									</div>
									<Button
										type="submit"
										loading={isCreating || isUpdating}
										className="min-w-[120px]"
									>
										{t('Saqlash')}
									</Button>
								</header>

								<div className="flex flex-col gap-3">
									<FormField
										control={form.control}
										name="template_text"
										render={({ field }) => (
											<FormItem className="flex flex-col gap-2">
												<div className="flex items-center justify-between">
													<label
														htmlFor={field.name}
														className="text-sm font-medium text-foreground"
													>
														{t('SMS matni')}
													</label>
													<span className="text-[11px] text-muted-foreground">
														{fields.template_text?.length ?? 0} {t('belgi')}
													</span>
												</div>
												<FormControl>
													<Textarea
														{...field}
														id={field.name}
														className="min-h-[160px] resize-y text-sm"
														onDrop={handleDropOver}
														onDragOver={(e) => e.preventDefault()}
														placeholder={t('SMS matnini kiriting')}
													/>
												</FormControl>
											</FormItem>
										)}
									/>
								</div>

								{selectedTemplateObj?.placeholders &&
									selectedTemplateObj.placeholders.length > 0 && (
										<div className="flex flex-col gap-2 rounded-lg border border-dashed border-border/60 bg-background/40 p-3">
											<p className="text-xs text-muted-foreground">
												{t("O'zgaruvchini xabaringizga sudrab tashlang")}
											</p>
											<div className="flex flex-wrap gap-1.5">
												{selectedTemplateObj.placeholders.map((placeholder, index) => (
													<PlaceholderItem key={index} placeholder={placeholder} />
												))}
											</div>
										</div>
									)}

								{selectedTemplateObj?.full_text_for_provider_moderation && (
									<div className="flex flex-col gap-2 rounded-lg border border-border/60 bg-background/60 p-4">
										<div className="flex items-center justify-between">
											<div className="flex flex-col gap-0.5">
												<span className="text-sm font-medium text-foreground">
													{t('Yuboriladigan SMS misoli')}
												</span>
												<span className="text-[11px] text-muted-foreground">
													{t('Provider moderatsiyasi uchun matn')}
												</span>
											</div>
											<Button
												type="button"
												size="icon"
												variant="ghost"
												onClick={() => {
													setIsEdit((prev) => !prev);
													suggestionRef.current?.focus();
												}}
												aria-label={t('Tahrirlash')}
											>
												<Pencil className="h-4 w-4" />
											</Button>
										</div>
										<div
											className={cn(
												'rounded-md text-sm',
												!isEdit && 'bg-secondary/60 px-3 py-2 text-foreground',
											)}
										>
											{!isEdit ? (
												<p className="whitespace-pre-wrap">
													{fields?.full_text_for_provider_moderation}
												</p>
											) : (
												<FormField
													name="full_text_for_provider_moderation"
													control={form.control}
													render={({ field }) => (
														<Textarea
															{...field}
															ref={suggestionRef}
															placeholder={t('Provider matnini kiriting')}
															className="min-h-[120px] text-sm"
														/>
													)}
												/>
											)}
										</div>
									</div>
								)}
							</div>
						)}
					</section>
				</div>
			</form>
		</Form>
	);
}
