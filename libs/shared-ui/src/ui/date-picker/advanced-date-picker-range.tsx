import { format } from 'date-fns';
import { CalendarIcon, CheckIcon } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';

import { useDeviceWidth, useLocale } from '@esm-front/shared/hooks';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { parseAsString, useQueryStates } from 'nuqs';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import { Calendar } from '../calendar';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
	type Alignment,
	type Side,
} from '../popover';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '../select';
import { presets } from './constants/presets';
import { getPresetRange } from './utils/get-presets-from-helpers';

export interface RangePickerWithPresetsProps {
	onUpdate?: (values: { range: DateRange }) => void;
	initialDateFrom?: Date;
	initialDateTo?: Date;
	align?: Alignment;
	popoverPlacement?: Side;
	removeRangeOnQuery?: boolean;
	className?: string;
	resetToDefaultRange?: boolean;
}

export const RangePickerWithPresets = ({
	initialDateFrom,
	initialDateTo,
	align = 'end',
	onUpdate,
	popoverPlacement = 'bottom',
	removeRangeOnQuery = false,
	className,
	resetToDefaultRange,
}: RangePickerWithPresetsProps) => {
	const { t } = useTranslation();
	const { currentLocale } = useLocale();
	const { isMobile } = useDeviceWidth();
	const [, setDateParams] = useQueryStates({
		from_date: parseAsString,
		to_date: parseAsString,
	});

	// Memoize default date range to avoid recalculation
	const defaultDateRange = useMemo(() => getDefaultDateRange(), []);
	const { from_date: defaultFromDate, to_date: defaultToDate } =
		defaultDateRange;

	// State
	const [range, setRange] = useState<DateRange>({
		from: initialDateFrom,
		to: initialDateTo,
	});
	const [open, setOpen] = useState(false);
	const [selectedPreset, setSelectedPreset] = useState<string | undefined>(
		undefined,
	);

	// Helper to check if a date is valid
	const isValidDate = useCallback((date?: Date) => {
		return date instanceof Date && !Number.isNaN(date.getTime());
	}, []);

	// Apply a preset
	const setPreset = useCallback(
		(preset: string) => {
			const newRange = getPresetRange(preset);
			setRange(newRange);
			setSelectedPreset(preset);
			onUpdate?.({ range: newRange });
		},
		[onUpdate],
	);

	// Reset the date range
	const resetValues = () => {
		if (removeRangeOnQuery) setDateParams({ from_date: null, to_date: null });

		const newRange = resetToDefaultRange
			? { from: defaultFromDate, to: defaultToDate }
			: { from: undefined, to: undefined };

		setRange(newRange);
		onUpdate?.({ range: newRange });
	};

	// Close popover and update
	const onClose = useCallback(() => {
		onUpdate?.({ range });
		setOpen(false);
	}, [onUpdate, range]);

	const fromDateIsValid = isValidDate(range?.from);
	const toDateIsValid = isValidDate(range?.to);

	// Preset button component
	const PresetButton = ({
		preset,
		label,
		isSelected,
	}: {
		preset: string;
		label: string;
		isSelected: boolean;
	}) => (
		<Button
			className={cn(isSelected && 'pointer-events-none')}
			variant="ghost"
			onClick={() => setPreset(preset)}
		>
			<span className={cn('pr-2 opacity-0', isSelected && 'opacity-70')}>
				<CheckIcon width={18} height={18} />
			</span>
			{label}
		</Button>
	);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger className={cn('w-full', className)} asChild>
				<div
					role="button"
					tabIndex={0}
					className={cn(
						'flex h-10 w-full cursor-pointer items-center justify-between shadow-sm gap-2 rounded-md border px-2 py-1 text-sm',
						!fromDateIsValid && 'py-1.5',
					)}
					onKeyDown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							e.currentTarget.click();
						}
					}}
				>
					<CalendarIcon className="h-5 w-5 text-muted-foreground" />
					<div className="flex w-full items-center justify-start text-sn">
						{fromDateIsValid
							? format(range.from!, 'PP', { locale: currentLocale })
							: t('MM/YYYY')}
						&nbsp; -&nbsp;
						{toDateIsValid
							? format(range.to!, 'PP', { locale: currentLocale })
							: t('MM/YYYY')}
					</div>
				</div>
			</PopoverTrigger>
			<PopoverContent
				align={align}
				className="m-2 h-max p-2 flex flex-col w-full"
				side={popoverPlacement}
			>
				<div className={cn('flex w-full py-2', className)}>
					<div className="flex w-full">
						<div className="flex flex-col w-full">
							{isMobile && (
								<Select value={selectedPreset} onValueChange={setPreset}>
									<SelectTrigger className="mx-auto mb-2 w-full">
										<SelectValue className="w-full" placeholder={t('Sanalar')} />
									</SelectTrigger>
									<SelectContent>
										{presets.map((preset) => (
											<SelectItem key={preset.name} value={preset.name}>
												{preset.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							)}
							<div className="w-full">
								<Calendar
									mode="range"
									className="w-full"
									selected={range}
									numberOfMonths={1}
									onSelect={(selected) => {
										setRange(selected || { from: undefined, to: undefined });
										onUpdate?.({ range: selected || { from: undefined, to: undefined } });
									}}
									defaultMonth={range.from}
								/>
							</div>
						</div>
					</div>
					{!isMobile && (
						<div className="flex flex-col items-end gap-1 border-l pr-2 pb-2 pl-4">
							{presets.map((preset) => (
								<PresetButton
									key={preset.name}
									preset={preset.name}
									label={preset.label}
									isSelected={selectedPreset === preset.name}
								/>
							))}
						</div>
					)}
				</div>
				<div className="flex justify-end gap-2 w-full flex-col lg:flex-row">
					<Button
						size="md"
						onClick={resetValues}
						className="w-full lg:w-auto"
						variant="outline"
					>
						{t('Tozalash')}
					</Button>
					<Button
						disabled={!range?.from || !range?.to}
						size="md"
						onClick={onClose}
						className="w-full lg:w-auto"
					>
						{t("Sana oralig'ini tanlash")}
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
};
