import { ClientFeedbackType } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import {
	Bug,
	Lightbulb,
	MessageCircle,
	ShieldAlert,
	Sparkles,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	value?: ClientFeedbackType;
	onChange: (next?: ClientFeedbackType) => void;
}

const ITEMS: Array<{
	key: ClientFeedbackType | undefined;
	label: string;
	icon: typeof Bug;
}> = [
	{ key: undefined, label: 'Hammasi', icon: Sparkles },
	{ key: ClientFeedbackType.BUG_REPORT, label: 'Xatolik', icon: Bug },
	{
		key: ClientFeedbackType.FEATURE_REQUEST,
		label: 'Yangi imkoniyat',
		icon: Lightbulb,
	},
	{ key: ClientFeedbackType.COMPLAINT, label: 'Shikoyat', icon: ShieldAlert },
	{
		key: ClientFeedbackType.GENERAL_FEEDBACK,
		label: 'Umumiy fikr',
		icon: MessageCircle,
	},
];

export const TypeFilterPills: FC<Props> = ({ value, onChange }) => {
	const { t } = useTranslation();
	return (
		<div className="flex flex-wrap items-center gap-2">
			{ITEMS.map(({ key, label, icon: Icon }) => {
				const active = value === key;
				return (
					<button
						key={label}
						type="button"
						onClick={() => onChange(key)}
						className={cn(
							'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
							active
								? 'border-primary bg-primary text-primary-foreground shadow-sm'
								: 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
						)}
					>
						<Icon className="h-3.5 w-3.5" />
						{t(label)}
					</button>
				);
			})}
		</div>
	);
};
