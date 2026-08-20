import { Badge, cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

interface Props {
	published: boolean;
	isDirty: boolean;
}

export function RenderFormStatus({ isDirty, published }: Props) {
	const { t } = useTranslation();

	const status = isDirty
		? {
				label: t("Saqlanmagan o'zgarishlar mavjud"),
				tone: 'amber' as const,
			}
		: !published
			? { label: t('Havola faol emas'), tone: 'amber' as const }
			: { label: t('Havola faol'), tone: 'emerald' as const };

	const toneClasses = {
		amber: {
			dot: 'bg-amber-500',
			text: 'text-amber-700 dark:text-amber-400',
		},
		emerald: {
			dot: 'bg-emerald-500',
			text: 'text-emerald-700 dark:text-emerald-400',
		},
	}[status.tone];

	return (
		<Badge
			variant="outline"
			className="gap-1.5 border-border/70 bg-background font-normal text-xs"
		>
			<span
				className={cn(
					'h-1.5 w-1.5 rounded-full',
					toneClasses.dot,
					isDirty && 'animate-pulse',
				)}
			/>
			<span className={cn('font-medium', toneClasses.text)}>{status.label}</span>
		</Badge>
	);
}
