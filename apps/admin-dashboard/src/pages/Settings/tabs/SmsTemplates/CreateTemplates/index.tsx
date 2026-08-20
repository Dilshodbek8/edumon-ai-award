import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
	Button,
	DynamicBreadcrumbs,
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Textarea,
	Wrapper,
	cn,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { GripVerticalIcon, RefreshCwIcon, X } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useCreateTemplate } from './hooks/useCreateTemplate';

import {
	ClientAutoSmsTemplatesType,
	SmsTemplatePlaceholders,
	SmsTemplateType,
} from '@esm-front/shared';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { type DragEvent, useCallback } from 'react';
import { type TemplatesFormSchemeType, templatesSchema } from './schema';

export default function CreateTemplates() {
	const { t } = useTranslation();
	const navigate = useNavigate();

	const form = useForm<TemplatesFormSchemeType>({
		resolver: zodResolver(templatesSchema(t)),
		mode: 'onChange',
		defaultValues: {
			template_text: '',
			placeholders: [],
			type: undefined,
			sms_template_type: undefined,
			full_text_for_provider_moderation: '',
		},
	});

	const {
		setValue,
		reset,
		control,
		handleSubmit,
		formState: { isDirty },
	} = form;

	const fields = useWatch({
		control,
	});

	function handleOnDrag(event: DragEvent, optionType: string) {
		event.dataTransfer.setData('suggests', optionType);
	}

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) navigate('/settings?tab=sms-templates');
		},
	});

	const handleOnDrop = useCallback(
		(e: DragEvent<HTMLTextAreaElement>) => {
			e.preventDefault();
			e.stopPropagation();

			const optionValue = e.dataTransfer.getData('suggests');
			if (!optionValue) return;

			const textarea = e.target as HTMLTextAreaElement;
			const currentText = fields.template_text || '';

			// Get cursor position or drop position
			let cursorPosition = textarea.selectionStart;

			// For drop events, we need to calculate the position based on mouse coordinates
			if (e.type === 'drop') {
				const rect = textarea.getBoundingClientRect();
				const x = e.clientX - rect.left;
				const y = e.clientY - rect.top;

				// This is a simplified calculation - you might need to adjust based on your font metrics
				const lineHeight =
					Number.parseInt(getComputedStyle(textarea).lineHeight, 10) || 20;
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

			const currentPlaceholders = fields.placeholders || [];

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
		[fields.template_text, fields.placeholders, setValue],
	);

	const handleOnDragOver = useCallback((event: DragEvent) => {
		event?.preventDefault();
	}, []);

	const { onSubmit, isSubmitting } = useCreateTemplate({
		reset,
	});

	const placeholderGroups = Object.values(SmsTemplatePlaceholders)?.map((el) => {
		return {
			label: el,
			value: el,
		};
	});

	const clientAutoOptions = Object.values(ClientAutoSmsTemplatesType).map(
		(el) => {
			return {
				label: el,
				value: el,
			};
		},
	);

	const smsTemplatesType = Object.values(SmsTemplateType).map((el) => {
		return {
			label: el,
			value: el,
		};
	});

	function handleManualRemovePlaceholder(value: SmsTemplatePlaceholders) {
		const currentPlaceholders = fields.placeholders || [];

		// remove from array
		setValue(
			'placeholders',
			currentPlaceholders.filter((el) => el !== value),
			{ shouldDirty: true },
		);

		const currentText = fields.template_text || '';

		// Match any form of {value}, including with extra spaces
		const regex = new RegExp(`\\{\\s*${value}\\s*\\}`, 'g');

		// Replace with empty string and clean up leftover spaces
		const cleanedText = currentText
			.replace(regex, '')
			.replace(/\s{2,}/g, ' ')
			.trim();

		setValue('template_text', cleanedText, {
			shouldDirty: true,
		});
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Shablonlar'),
							link: '/settings?tab=sms-templates',
						},
						{
							title: t("Yangi shablon qo'shish"),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Wrapper>
				<Form {...form}>
					<form onSubmit={handleSubmit(onSubmit)}>
						<div className="flex justify-end">
							<Button
								icon={<RefreshCwIcon />}
								variant="outline"
								onClick={() => reset()}
								type="button"
							>
								{t('Tozalash')}
							</Button>
						</div>
						<p className="text-sm">
							{t(
								'Shablon matnida belgilarga qo’shish uchun {belgi} ni shablon matniga tashlang',
							)}
						</p>
						<FormField
							name="placeholders"
							control={control}
							render={() => (
								<FormItem className="w-full">
									<Accordion type="single" collapsible defaultValue="item-1">
										<AccordionItem value="item-1">
											<AccordionTrigger>
												<div className="flex items-center gap-2 text-sm">
													<FormLabel isRequired>
														{t("Shablonga qo'shiladigan o'zgaruvchilar")}
													</FormLabel>
												</div>
											</AccordionTrigger>
											<AccordionContent className="flex flex-wrap gap-3">
												{placeholderGroups.map((group) => (
													<div
														key={group.value}
														draggable
														onDragStart={(e) => handleOnDrag(e, group.value)}
														className={cn(
															'min-w-20 border p-2 rounded-lg flex items-center gap-2 relative',
															{
																'bg-gray-200 dark:bg-gray-800': fields.placeholders?.includes(
																	group.value,
																),
															},
														)}
													>
														<div className="flex items-center gap-2">
															<div className="flex items-center gap-2 text-muted-foreground cursor-pointer">
																<GripVerticalIcon size={ACTIONS_ICON_SIZE} />
															</div>
															<Button
																className="[&_svg:not([class*='size-'])]:size-3 w-5 h-5"
																size="icon"
																type="button"
																title={t("Tanlangan o'zgaruvchini o'chirish")}
																aria-label={t("Tanlangan o'zgaruvchini o'chirish")}
																disabled={!fields.placeholders?.includes(group.value)}
																variant="outline"
																onClick={() => handleManualRemovePlaceholder(group.value)}
															>
																<X className="size-3" />
															</Button>
														</div>
														{group.label}
													</div>
												))}
											</AccordionContent>
										</AccordionItem>
									</Accordion>
									<FormMessage />

									<FormDescription className="my-3 text-sm font-semibold">
										{t(
											"To'liq o'chirish uchun bu o'zgaruvchini 'X' tugmasi orqali olib tashlang. Matndan faqat o'chirish yetarli emas.",
										)}
									</FormDescription>
								</FormItem>
							)}
						/>

						<div className="flex flex-col gap-4">
							<FormField
								name="type"
								control={control}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired htmlFor="type">
											{t('Turi')}
										</FormLabel>
										<FormControl>
											<ReactSelect
												id="type"
												placeholder={t('Turini tanlang')}
												options={clientAutoOptions}
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								name="template_text"
								control={control}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired htmlFor="template_text">
											{t('Shablon matni')}
										</FormLabel>
										<FormControl>
											<Textarea
												onDrop={handleOnDrop}
												id="template_text"
												placeholder={t('Shablon matnini kiriting')}
												onDragOver={handleOnDragOver}
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<div className="flex flex-col items-start gap-4 md:flex-row">
								<FormField
									control={control}
									name="sms_template_type"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel isRequired htmlFor="sms_template_type">
												{t('SMS turi')}
											</FormLabel>
											<FormControl>
												<ReactSelect
													options={smsTemplatesType}
													{...field}
													isSearchable={true}
													isClearable={true}
													placeholder={t('SMS turlarini tanlang')}
													id="sms_template_type"
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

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
													className="w-full"
													id="full_text_for_provider_moderation"
													{...field}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
						</div>
						<footer>
							<div className="flex justify-end gap-4 p-4">
								<Button
									onClick={() => handleStateChange(false)}
									type="reset"
									variant="outline"
									disabled={isSubmitting}
								>
									{t('Bekor qilish')}
								</Button>
								<Button disabled={isSubmitting} className="cursor-pointer">
									{t('Saqlash')}
								</Button>
							</div>
						</footer>
					</form>
				</Form>
			</Wrapper>
		</>
	);
}
