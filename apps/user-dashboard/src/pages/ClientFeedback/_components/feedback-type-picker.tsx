import { ClientFeedbackType } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import {
	Bug,
	Check,
	Lightbulb,
	MessageCircle,
	ShieldAlert,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	value?: ClientFeedbackType;
	onChange: (next: ClientFeedbackType) => void;
}

interface CardSpec {
	key: ClientFeedbackType;
	title: string;
	description: string;
	icon: typeof Bug;
	/** tailwind classes for the accent ring/glow when selected */
	accent: string;
	/** muted icon container when not selected */
	idle: string;
}

const CARDS: CardSpec[] = [
	{
		key: ClientFeedbackType.BUG_REPORT,
		title: 'Xatolik',
		description: 'Tizimda nimadir noto`g`ri ishlayotganini xabar bering.',
		icon: Bug,
		accent:
			'ring-rose-500/60 bg-rose-500/10 text-rose-600 dark:text-rose-300 shadow-[0_0_0_4px_rgba(244,63,94,0.08)]',
		idle: 'bg-rose-500/5 text-rose-500/80',
	},
	{
		key: ClientFeedbackType.FEATURE_REQUEST,
		title: 'Yangi imkoniyat',
		description: 'Tizimga qo`shilishi kerak deb hisoblagan g`oyangizni yuboring.',
		icon: Lightbulb,
		accent:
			'ring-amber-500/60 bg-amber-500/10 text-amber-600 dark:text-amber-300 shadow-[0_0_0_4px_rgba(245,158,11,0.08)]',
		idle: 'bg-amber-500/5 text-amber-500/80',
	},
	{
		key: ClientFeedbackType.COMPLAINT,
		title: 'Shikoyat',
		description: 'Sizni xafa qilgan tajriba haqida bizga bildiring.',
		icon: ShieldAlert,
		accent:
			'ring-orange-500/60 bg-orange-500/10 text-orange-600 dark:text-orange-300 shadow-[0_0_0_4px_rgba(249,115,22,0.08)]',
		idle: 'bg-orange-500/5 text-orange-500/80',
	},
	{
		key: ClientFeedbackType.GENERAL_FEEDBACK,
		title: 'Umumiy fikr',
		description: 'Maqtov, taklif yoki istalgan boshqa fikrlaringizni qoldiring.',
		icon: MessageCircle,
		accent:
			'ring-sky-500/60 bg-sky-500/10 text-sky-600 dark:text-sky-300 shadow-[0_0_0_4px_rgba(14,165,233,0.08)]',
		idle: 'bg-sky-500/5 text-sky-500/80',
	},
];

function radioKeyHandler<T>(
	items: readonly T[],
	current: T | undefined,
	onChange: (next: T) => void,
) {
	return (e: React.KeyboardEvent<HTMLElement>) => {
		if (
			e.key !== 'ArrowLeft' &&
			e.key !== 'ArrowRight' &&
			e.key !== 'ArrowUp' &&
			e.key !== 'ArrowDown'
		) {
			return;
		}
		e.preventDefault();
		const idx = items.findIndex((i) => i === current);
		const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
		const nextIdx = (idx + dir + items.length) % items.length;
		onChange(items[nextIdx]);
	};
}

export const FeedbackTypePicker: FC<Props> = ({ value, onChange }) => {
	const { t } = useTranslation();
	return (
		<div
			role="radiogroup"
			aria-label={t('Murojaat turini tanlang')}
			className="grid grid-cols-1 gap-3 sm:grid-cols-2"
			onKeyDown={radioKeyHandler(
				CARDS.map((c) => c.key),
				value,
				onChange,
			)}
		>
			{CARDS.map(({ key, title, description, icon: Icon, accent, idle }) => {
				const selected = value === key;
				return (
					<button
						key={key}
						type="button"
						role="radio"
						aria-checked={selected}
						tabIndex={
							selected || (value === undefined && key === CARDS[0].key) ? 0 : -1
						}
						onClick={() => onChange(key)}
						className={cn(
							'group relative flex h-full flex-col items-start gap-3 rounded-xl border bg-card/40 p-4 text-left transition-all',
							'hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm',
							selected
								? 'border-primary/50 ring-2 ring-offset-2 ring-offset-background ' +
										accent
								: 'border-border',
						)}
					>
						<span
							className={cn(
								'grid h-10 w-10 place-items-center rounded-lg transition-colors',
								selected ? '' : idle,
							)}
						>
							<Icon className="h-5 w-5" />
						</span>

						<div className="flex flex-col gap-1">
							<span className="font-medium leading-tight">{t(title)}</span>
							<span className="text-xs leading-relaxed text-muted-foreground">
								{t(description)}
							</span>
						</div>

						{selected && (
							<span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground shadow">
								<Check className="h-3.5 w-3.5" strokeWidth={3} />
							</span>
						)}
					</button>
				);
			})}
		</div>
	);
};
