import { useLocale } from '@esm-front/shared/hooks';
import { isValidDate } from '@esm-front/shared/utils';
import { format } from 'date-fns';
import { CalendarIcon, Paintbrush, X } from 'lucide-react';
import {
	type ChangeEvent,
	forwardRef,
	useCallback,
	useEffect,
	useState,
} from 'react';
import type { Matcher } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import { Calendar } from '../calendar';
import { Input } from '../input';
import {
	type Alignment,
	Popover,
	PopoverAnchor,
	PopoverContent,
	type Side,
} from '../popover';
import { INPUT_FORMAT, tryParseInput } from './utils/date-picker-utils';

export type Props = {
	popoverPlacement?: Side;
	inputClassName?: string;
	selected: Date | null | undefined;
	className?: string;
	placeholderText?: string;
	calendarDisabled?: Matcher | Matcher[] | undefined;
	align?: Alignment;
	onSelect: (date: Date | undefined) => void;
	disabled?: boolean;
	inputId?: string;
	removeFromQuery?: (date: Date) => void;
};

function formatForInput(date: Date | null | undefined): string {
	return date && isValidDate(date) ? format(date, INPUT_FORMAT) : '';
}

const DatePicker = forwardRef<HTMLDivElement, Props>((props, ref) => {
	const { t } = useTranslation();
	const {
		selected,
		onSelect,
		className,
		popoverPlacement = 'bottom',
		disabled = false,
		inputClassName,
		placeholderText,
		calendarDisabled,
		inputId,
		removeFromQuery,
		align = 'start',
	} = props;

	const { currentLocale } = useLocale();

	const [inputValue, setInputValue] = useState<string>(() =>
		formatForInput(selected),
	);
	const [previewMonth, setPreviewMonth] = useState<Date>(() =>
		selected && isValidDate(selected) ? selected : new Date(),
	);
	const [open, setOpen] = useState(false);

	// Sync local input when the caller updates `selected` externally
	// (form reset, query param change, external setValue, etc.).
	// Depend on the numeric timestamp rather than the Date identity so
	// parent re-renders that reconstruct a new Date with the same ms value
	// (common with react-hook-form reset during background refetches) do
	// not clobber in-progress typing.
	const selectedMs =
		selected && isValidDate(selected) ? selected.getTime() : null;
	useEffect(() => {
		setInputValue(formatForInput(selected));
		if (selected && isValidDate(selected)) {
			setPreviewMonth(selected);
		}
	}, [selectedMs]);

	const commitOrRevert = useCallback(() => {
		const parsed = tryParseInput(inputValue, calendarDisabled);
		if (parsed) return; // current text is already valid — leave it
		// revert the displayed text to the last committed `selected`
		setInputValue(formatForInput(selected));
	}, [inputValue, calendarDisabled, selected]);

	const handleType = useCallback(
		(e: ChangeEvent<HTMLInputElement>) => {
			const next = e.target.value;
			setInputValue(next);
			// Empty input is a deliberate clear action, not partial typing.
			// Fire onSelect(undefined) so form state unsets the value.
			if (next === '') {
				onSelect(undefined);
				return;
			}
			const parsed = tryParseInput(next, calendarDisabled);
			if (parsed) {
				setPreviewMonth(parsed);
				onSelect(parsed);
			}
		},
		[calendarDisabled, onSelect],
	);

	const handleFocus = useCallback(() => {
		if (disabled) return;
		setOpen(true);
	}, [disabled]);

	const handleBlur = useCallback(() => {
		commitOrRevert();
	}, [commitOrRevert]);

	const handleOpenChange = useCallback(
		(next: boolean) => {
			if (!next) commitOrRevert();
			setOpen(next);
		},
		[commitOrRevert],
	);

	const handleCalendarPick = useCallback(
		(date: Date | undefined) => {
			if (date) {
				setInputValue(formatForInput(date));
				setPreviewMonth(date);
				onSelect(date);
				setOpen(false);
			} else {
				setInputValue('');
				onSelect(undefined);
			}
		},
		[onSelect],
	);

	const handleClear = useCallback(() => {
		if (removeFromQuery && selected) {
			removeFromQuery(selected);
		}
		setInputValue('');
		onSelect(undefined);
	}, [removeFromQuery, selected, onSelect]);

	return (
		<div ref={ref} className={cn('w-full min-w-52', className)}>
			<Popover modal open={open} onOpenChange={handleOpenChange}>
				<PopoverAnchor asChild>
					<Input
						id={inputId}
						value={inputValue}
						onChange={handleType}
						onFocus={handleFocus}
						onBlur={handleBlur}
						placeholder={placeholderText ?? 'DD.MM.YYYY'}
						disabled={disabled}
						autoComplete="off"
						inputMode="numeric"
						className={cn(inputClassName, 'pr-9')}
						endIcon={
							selected && !disabled ? (
								<button
									type="button"
									tabIndex={-1}
									aria-label={t('Tozalash')}
									onMouseDown={(e) => e.preventDefault()}
									onClick={handleClear}
									className="group pointer-events-auto"
								>
									<CalendarIcon className="h-4 w-4 text-muted-foreground group-hover:hidden" />
									<X className="hidden h-4 w-4 text-muted-foreground group-hover:block" />
								</button>
							) : (
								<CalendarIcon className="pointer-events-none h-4 w-4 text-muted-foreground" />
							)
						}
					/>
				</PopoverAnchor>
				<PopoverContent
					align={align}
					side={popoverPlacement}
					onOpenAutoFocus={(e) => e.preventDefault()}
				>
					<Calendar
						mode="single"
						className={className}
						locale={currentLocale}
						month={previewMonth}
						onMonthChange={setPreviewMonth}
						selected={isValidDate(selected) ? selected : undefined}
						required={false}
						onSelect={handleCalendarPick}
						disabled={calendarDisabled}
						id={inputId}
					/>

					<div className="flex justify-end mt-2">
						<Button
							onClick={handleClear}
							variant="outline"
							icon={<Paintbrush />}
							disabled={disabled || !selected}
							size="sm"
						>
							{t('Tozalash')}
						</Button>
					</div>
				</PopoverContent>
			</Popover>
		</div>
	);
});

DatePicker.displayName = 'DatePicker';

export { DatePicker };
