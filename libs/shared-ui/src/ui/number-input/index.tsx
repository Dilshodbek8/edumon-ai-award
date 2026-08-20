import { ChevronDown, ChevronUp } from 'lucide-react';
import { forwardRef, useCallback, useEffect, useState } from 'react';
import { NumericFormat, type NumericFormatProps } from 'react-number-format';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import { Input } from '../input';

export interface NumberInputProps
	extends Omit<NumericFormatProps, 'value' | 'onValueChange'> {
	stepper?: number;
	thousandSeparator?: string;
	placeholder?: string;
	defaultValue?: number;
	min?: number;
	max?: number;
	/** null renders as an empty input (a cleared field persisted by RHF). */
	value?: number | null;
	suffix?: string;
	prefix?: string;
	onValueChange?: (value: number | undefined) => void;
	fixedDecimalScale?: boolean;
	decimalScale?: number;
	disabled?: boolean;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
	(
		{
			stepper = 1,
			thousandSeparator,
			placeholder,
			defaultValue,
			min = 0,
			max = Number.POSITIVE_INFINITY,
			onValueChange,
			fixedDecimalScale = false,
			decimalScale = 0,
			suffix,
			prefix,
			disabled,
			value: controlledValue,
			...props
		},
		ref,
	) => {
		const [value, setValue] = useState<number | null | undefined>(
			controlledValue ?? defaultValue,
		);

		const handleIncrement = useCallback(() => {
			setValue((prev) => (prev == null ? stepper : Math.min(prev + stepper, max)));
		}, [stepper, max]);

		const handleDecrement = useCallback(() => {
			setValue((prev) =>
				prev == null ? -stepper : Math.max(prev - stepper, min),
			);
		}, [stepper, min]);

		useEffect(() => {
			if (controlledValue !== undefined) {
				setValue(controlledValue);
			}
		}, [controlledValue]);

		const handleChange = (values: {
			value: string;
			floatValue: number | undefined;
		}) => {
			const newValue = values.floatValue ?? undefined;
			setValue(newValue);
			onValueChange?.(newValue);
		};

		const handleBlur = () => {
			if (value != null) {
				if (value < min) setValue(min);
				if (value > max) setValue(max);
			}
		};

		return (
			<div className={cn('relative flex items-center', disabled && 'opacity-50')}>
				<NumericFormat
					value={value}
					onValueChange={handleChange}
					thousandSeparator={thousandSeparator}
					decimalScale={decimalScale}
					fixedDecimalScale={fixedDecimalScale}
					allowNegative={min < 0}
					valueIsNumericString
					onBlur={handleBlur}
					disabled={disabled}
					max={max}
					min={min}
					prefix={prefix}
					customInput={Input}
					placeholder={placeholder}
					className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none rounded-none relative [input:textfield]:rounded-none"
					getInputRef={ref}
					style={{
						borderTopRightRadius: '0',
						borderBottomRightRadius: '0',
					}}
					onKeyDown={(e) => {
						if (e.key === 'ArrowUp') {
							e.preventDefault();
							handleIncrement();
						} else if (e.key === 'ArrowDown') {
							e.preventDefault();
							handleDecrement();
						}
					}}
					{...props}
				/>

				{suffix && (
					<div className="-translate-y-1/2 absolute top-1/2 right-16 transform text-card-foreground text-sm">
						{suffix}
					</div>
				)}

				<div className="flex flex-col">
					<Button
						aria-label="Increase value"
						className="h-5 rounded-l-none rounded-br-none border-input border-b-[0.5px] border-l-0 px-2 focus-visible:relative"
						variant="outline"
						type="button"
						onClick={handleIncrement}
						disabled={value === max || disabled}
					>
						<ChevronUp size={15} />
					</Button>
					<Button
						aria-label="Decrease value"
						className="h-5 rounded-l-none rounded-tr-none border-input border-t-[0.5px] border-l-0 px-2 focus-visible:relative"
						variant="outline"
						type="button"
						onClick={handleDecrement}
						disabled={value === min || disabled}
					>
						<ChevronDown size={15} />
					</Button>
				</div>
			</div>
		);
	},
);
