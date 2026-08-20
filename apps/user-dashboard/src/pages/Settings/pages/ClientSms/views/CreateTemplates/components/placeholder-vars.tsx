import type { SmsTemplatePlaceholders } from '@esm-front/shared';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
	cn,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import filterPlaceholders from '@user-dashboard/utils/filterPlaceholders';
import { GripVerticalIcon, X } from 'lucide-react';
import type { DragEvent } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TemplatesFormSchemeType } from '../schema';

type Props = {
	handleOnDrag(event: DragEvent, optionType: string): void;
};

export default function PlaceholderVars({ handleOnDrag }: Props) {
	const { t } = useTranslation();
	const form = useFormContext<TemplatesFormSchemeType>();

	const placeholders = useWatch({ control: form.control, name: 'placeholders' });
	const smsTemplateType = useWatch({
		control: form.control,
		name: 'sms_template_type',
	});
	const templateText = useWatch({
		control: form.control,
		name: 'template_text',
	});
	const filteredPlaceholders = filterPlaceholders(smsTemplateType);

	function handleManualRemovePlaceholder(value: SmsTemplatePlaceholders) {
		const currentPlaceholders = placeholders || [];

		// remove from array
		form.setValue(
			'placeholders',
			currentPlaceholders.filter((el) => el !== value),
			{ shouldDirty: true },
		);

		const currentText = templateText || '';

		// Match any form of {value}, including with extra spaces
		const regex = new RegExp(`\\{\\s*${value}\\s*\\}`, 'g');

		// Replace with empty string and clean up leftover spaces
		const cleanedText = currentText
			.replace(regex, '')
			.replace(/\s{2,}/g, ' ')
			.trim();

		form.setValue('template_text', cleanedText, {
			shouldDirty: true,
		});
	}

	return (
		<FormField
			name="placeholders"
			render={() => (
				<FormItem>
					<Accordion type="single" collapsible defaultValue="item-1">
						<AccordionItem value="item-1" className="border-none">
							<AccordionTrigger className="py-3 hover:no-underline">
								<div className="flex items-center gap-2 text-sm">
									<FormLabel htmlFor="placeholders">
										{t('Shablonga qo\u2019shiladigan o\u2019zgaruvchilar')}
									</FormLabel>
									<span className="text-destructive">*</span>
									{placeholders?.length > 0 && (
										<span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-medium text-primary-foreground">
											{placeholders.length}
										</span>
									)}
								</div>
							</AccordionTrigger>
							<AccordionContent className="flex flex-wrap gap-2 pt-1">
								{filteredPlaceholders.map((group) => {
									const isActive = placeholders?.includes(
										group.value as SmsTemplatePlaceholders,
									);
									return (
										<Tooltip key={group.value}>
											<div
												draggable
												onDragStart={(e) => handleOnDrag(e, group.value)}
												className={cn(
													'group/chip flex cursor-grab items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-all active:cursor-grabbing',
													isActive
														? 'border-primary/40 bg-primary/10 text-foreground'
														: 'border-border/60 bg-card text-muted-foreground hover:border-border hover:bg-muted/30',
												)}
											>
												<GripVerticalIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
												<TooltipTrigger asChild>
													<span className="font-mono text-[11px]">{group.value}</span>
												</TooltipTrigger>
												{isActive && (
													<button
														type="button"
														title={t('Tanlangan o\u2019zgaruvchini o\u2019chirish')}
														aria-label={t('Tanlangan o\u2019zgaruvchini o\u2019chirish')}
														className="ml-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
														onClick={(e) => {
															e.stopPropagation();
															handleManualRemovePlaceholder(
																group.value as SmsTemplatePlaceholders,
															);
														}}
													>
														<X className="h-3 w-3" />
													</button>
												)}
												<TooltipContent>{group.label}</TooltipContent>
											</div>
										</Tooltip>
									);
								})}
							</AccordionContent>
						</AccordionItem>
					</Accordion>
					<FormDescription className="text-xs text-muted-foreground">
						{t(
							"To\u2019liq o\u2019chirish uchun bu o\u2019zgaruvchini 'X' tugmasi orqali olib tashlang. Matndan faqat o\u2019chirish yetarli emas.",
						)}
					</FormDescription>
					<FormMessage />
				</FormItem>
			)}
			control={form.control}
		/>
	);
}
