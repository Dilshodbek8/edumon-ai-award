import { ClientAutoSmsSendingType } from '@esm-front/shared';
import {
	cn,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	Switch,
} from '@esm-front/shared-ui';
import type { TemplatesType } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import { clientSmsTemplates } from '../../../constants';

interface Props {
	template: TemplatesType;
	selectedTemplate: string;
	handleTemplateChange: (templateId: string) => void;
	handleTypeChange: (templateId: string, type: ClientAutoSmsSendingType) => void;
	handleSwitchToggle: (templateId: string, checked: boolean) => void;
	templateStates: Record<
		string,
		{ status: boolean; type: ClientAutoSmsSendingType }
	>;
	hasEskizIntegration: boolean;
}

export const TemplateCard = ({
	template,
	selectedTemplate,
	handleTemplateChange,
	handleTypeChange,
	handleSwitchToggle,
	templateStates,
	hasEskizIntegration,
}: Props) => {
	const { t } = useTranslation();
	const isSelected = selectedTemplate === template.id;
	const isActive = templateStates[template.id]?.status || false;
	const currentType = templateStates[template.id]?.type;
	const clientSmsTemplatesOptions = clientSmsTemplates(t);
	const label = clientSmsTemplatesOptions.find(
		(option) => option.value === template.type,
	)?.label;

	const selectTemplate = () => handleTemplateChange(template.id);
	const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();

	return (
		<div
			role="button"
			tabIndex={0}
			onClick={selectTemplate}
			onKeyDown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					selectTemplate();
				}
			}}
			aria-pressed={isSelected}
			className={cn(
				'group relative flex w-full cursor-pointer flex-col gap-3 rounded-lg border bg-background/60 p-3 text-left transition-all',
				'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
				isSelected
					? 'border-primary/60 bg-primary/5 shadow-sm'
					: 'border-border/60 hover:border-border hover:bg-secondary/40',
			)}
		>
			<span
				aria-hidden="true"
				className={cn(
					'absolute left-0 top-3 h-5 w-[3px] rounded-r-full bg-primary transition-opacity',
					isSelected ? 'opacity-100' : 'opacity-0',
				)}
			/>
			<div className="flex items-start justify-between gap-3">
				<span className="text-sm font-medium text-foreground">{label}</span>
				<span
					className={cn(
						'inline-flex h-1.5 w-1.5 shrink-0 translate-y-2 rounded-full transition-colors',
						isActive ? 'bg-emerald-500' : 'bg-muted-foreground/30',
					)}
					aria-hidden="true"
				/>
			</div>

			<div className="flex items-center justify-between gap-2">
				<Select
					value={currentType}
					onValueChange={(value) =>
						handleTypeChange(template.id, value as ClientAutoSmsSendingType)
					}
				>
					<SelectTrigger
						onClick={stopBubble}
						onPointerDown={stopBubble}
						className="h-8 w-[120px] text-xs"
					>
						<SelectValue placeholder={t('Yetkazib berish')} />
					</SelectTrigger>
					<SelectContent>
						<SelectItem
							disabled={!hasEskizIntegration}
							value={ClientAutoSmsSendingType.SMS}
						>
							SMS
						</SelectItem>
						<SelectItem value={ClientAutoSmsSendingType.TELEGRAM}>
							Telegram
						</SelectItem>
					</SelectContent>
				</Select>

				<Switch
					checked={isActive}
					onClick={stopBubble}
					onCheckedChange={(checked) => {
						handleSwitchToggle(template.id, checked);
						handleTemplateChange(template.id);
					}}
				/>
			</div>
		</div>
	);
};
