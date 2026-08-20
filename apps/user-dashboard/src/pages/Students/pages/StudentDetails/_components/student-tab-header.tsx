import { cn } from '@esm-front/shared-ui';
import type { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface StudentTabHeaderProps {
	/** Main heading shown on the left side of the header. */
	title: string;
	/**
	 * Optional numeric count. When defined, a pill is rendered next to the title.
	 * Pass `undefined` (not `0`) to hide the badge entirely.
	 */
	count?: number;
	/** Suffix shown inside the badge after the count (e.g. "izoh", "guruh"). */
	countLabel?: string;
	/**
	 * Text shown inside the badge when `count` is `0`.
	 * Defaults to the translated "Mavjud emas".
	 */
	emptyLabel?: string;
	/** Optional secondary line below the title. */
	description?: string;
	/** Filter controls rendered on the right-hand cluster. */
	filters?: ReactNode;
	/** Primary actions (e.g. create button) rendered at the end of the cluster. */
	actions?: ReactNode;
	/**
	 * - `row`: single horizontal line (title | filters + actions). Default.
	 * - `stacked`: title on top, filters/actions on a dedicated second row.
	 *   Use for tabs with 2+ filters that would otherwise crowd the title.
	 */
	layout?: 'row' | 'stacked';
	className?: string;
}

/**
 * Shared header for every tab inside `StudentDetails`.
 *
 * Keeps the bordered card aesthetic of the previous `StudentNotesHeader` while
 * exposing slot-based `filters` and `actions` so each tab can plug in its own
 * form-bound controls without the header knowing about form plumbing.
 */
export const StudentTabHeader: FC<StudentTabHeaderProps> = ({
	title,
	count,
	countLabel,
	emptyLabel,
	description,
	filters,
	actions,
	layout = 'row',
	className,
}) => {
	const { t } = useTranslation();
	const hasBadge = typeof count === 'number';
	const hasTrailing = Boolean(filters) || Boolean(actions);
	const isStacked = layout === 'stacked';

	const badgeText = count
		? `${count}${countLabel ? ` ${countLabel}` : ''}`
		: (emptyLabel ?? t('Mavjud emas'));

	return (
		<header
			className={cn(
				'my-2 flex flex-col gap-4 rounded-md border p-4',
				!isStacked && 'md:flex-row md:items-center md:justify-between md:gap-6',
				className,
			)}
		>
			<div className="flex min-w-0 flex-col gap-1">
				<div className="flex flex-wrap items-center gap-2 md:gap-3">
					<h1 className="truncate font-medium text-base lg:text-lg">{title}</h1>
					{hasBadge && (
						<span
							className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary text-xs md:text-sm"
							aria-live="polite"
						>
							{badgeText}
						</span>
					)}
				</div>
				{description && (
					<p className="text-muted-foreground text-sm">{description}</p>
				)}
			</div>

			{hasTrailing && (
				<div
					className={cn(
						'flex flex-col gap-2 md:flex-row md:items-center md:gap-3',
						isStacked ? 'md:justify-start' : 'md:justify-end',
					)}
				>
					{filters}
					{actions}
				</div>
			)}
		</header>
	);
};
