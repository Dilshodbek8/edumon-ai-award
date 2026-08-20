import en from 'react-phone-number-input/locale/en.json';
import ru from 'react-phone-number-input/locale/ru.json';

import { type VariantProps, cva } from 'class-variance-authority';
import { Check, ChevronDown } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import * as RPNInput from 'react-phone-number-input';
import flags from 'react-phone-number-input/flags';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from '../command';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';

/**
 * Container for the whole control. The control is rendered as ONE grouped
 * field: a single border + radius live here, and the focus ring is driven by
 * `focus-within` so the entire group lights up whether the user is in the
 * country select or the number input. The inner segments (country button +
 * input) are transparent and borderless so they never draw competing boxes.
 */
const phoneInputVariants = cva(
	cn(
		'flex h-10 w-full items-center overflow-hidden rounded-md border text-sm shadow-xs',
		'transition-[color,box-shadow] outline-none',
		'focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[2px]',
		'has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50',
		'has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20',
		'dark:has-[[aria-invalid=true]]:ring-destructive/40',
	),
	{
		variants: {
			variant: {
				default: 'border-input bg-background',
				outline: 'border-accent bg-white dark:border-input dark:bg-background',
			},
		},
		defaultVariants: {
			variant: 'default',
		},
	},
);

type PhoneVariantProps = VariantProps<typeof phoneInputVariants>;

type PhoneInputProps = Omit<
	React.ComponentProps<'input'>,
	'onChange' | 'value' | 'ref'
> &
	Omit<RPNInput.Props<typeof RPNInput.default>, 'onChange'> & {
		onChange?: (value: string) => void;
		containerClassName?: string;
		variant?: PhoneVariantProps['variant'];
	};

const PhoneInput: React.ForwardRefExoticComponent<PhoneInputProps> =
	React.forwardRef<React.ElementRef<typeof RPNInput.default>, PhoneInputProps>(
		(
			{
				className,
				onChange,
				containerClassName,
				defaultCountry = 'UZ',
				variant,
				...props
			},
			ref,
		) => {
			const { i18n } = useTranslation();

			const locale = React.useMemo(
				() => (i18n.language === 'ru' ? ru : en),
				[i18n.language],
			);

			return (
				<RPNInput.default
					ref={ref}
					defaultCountry={defaultCountry}
					limitMaxLength
					className={cn(phoneInputVariants({ variant }), containerClassName)}
					flagComponent={FlagComponent}
					labels={locale}
					addInternationalOption={false}
					focusInputOnCountrySelection
					countrySelectComponent={CountrySelect}
					inputComponent={InputComponent}
					numberInputProps={{ className }}
					initialValueFormat="national"
					onChange={(value) => onChange?.((value ?? '') as string)}
					{...props}
				/>
			);
		},
	);
PhoneInput.displayName = 'PhoneInput';

/**
 * The number segment. A bare input with no border / ring / shadow of its own —
 * the surrounding container owns all of that. Callers can still pass `className`
 * (e.g. text alignment) through `numberInputProps`.
 */
const InputComponent = React.forwardRef<
	HTMLInputElement,
	React.ComponentProps<'input'>
>(({ className, ...props }, ref) => {
	return (
		<input
			ref={ref}
			className={cn(
				'h-full w-full min-w-0 rounded-none border-0 bg-transparent px-3 py-1',
				'text-sm font-normal text-foreground shadow-none outline-none',
				'placeholder:font-medium placeholder:text-muted-foreground',
				'disabled:cursor-not-allowed',
				// The segment is transparent so the container's bg shows through —
				// which means Chrome's autofill yellow would too. Park the autofill
				// background transition far in the future so it never paints, and
				// keep the text color readable.
				'[&:-webkit-autofill]:[transition:background-color_600000s_0s]',
				'[&:-webkit-autofill]:[-webkit-text-fill-color:hsl(var(--foreground))]',
				className,
			)}
			{...props}
		/>
	);
});
InputComponent.displayName = 'PhoneNumberInput';

type CountryEntry = { label: string; value: RPNInput.Country | undefined };

type CountrySelectProps = {
	disabled?: boolean;
	value: RPNInput.Country;
	options: CountryEntry[];
	className?: string;
	onChange: (country: RPNInput.Country) => void;
};

/**
 * The country segment. A borderless trigger that shows the flag + calling code,
 * separated from the number input by a single divider. The dropdown is a
 * searchable command list so long country lists stay navigable.
 */
const CountrySelect = ({
	disabled,
	value: selectedCountry,
	options: countryList,
	onChange,
}: CountrySelectProps) => {
	const { t } = useTranslation();
	const [open, setOpen] = React.useState(false);

	return (
		<Popover open={open} onOpenChange={setOpen} modal={true}>
			<PopoverTrigger asChild>
				<Button
					variant="ghost"
					type="button"
					aria-label={t('Davlat kodi')}
					className={cn(
						'h-full shrink-0 gap-1.5 rounded-none border-0 border-input border-r bg-transparent px-3',
						'font-normal text-foreground shadow-none hover:bg-accent hover:text-foreground',
						'focus-visible:ring-0 focus-visible:ring-offset-0 disabled:opacity-100',
					)}
					disabled={disabled}
				>
					<FlagComponent country={selectedCountry} countryName={selectedCountry} />
					{selectedCountry && (
						<span className="text-sm tabular-nums">
							{`+${RPNInput.getCountryCallingCode(selectedCountry)}`}
						</span>
					)}
					<ChevronDown
						className={cn(
							'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
							open && 'rotate-180',
						)}
					/>
				</Button>
			</PopoverTrigger>
			<PopoverContent side="bottom" align="start" className="w-64 p-0 shadow-xl">
				<Command>
					<CommandInput placeholder={t('Qidirish')} className="h-9" />
					<CommandList>
						<CommandEmpty>{t('Topilmadi')}</CommandEmpty>
						<div className="max-h-72 overflow-y-auto no-scrollbar">
							<CommandGroup>
								{countryList.map(({ value, label }) =>
									value ? (
										<CountrySelectOption
											key={value}
											country={value}
											countryName={label}
											selected={value === selectedCountry}
											onChange={(country) => {
												onChange(country);
												setOpen(false);
											}}
										/>
									) : null,
								)}
							</CommandGroup>
						</div>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
};

interface CountrySelectOptionProps extends RPNInput.FlagProps {
	selected: boolean;
	onChange: (country: RPNInput.Country) => void;
}

const CountrySelectOption = ({
	country,
	countryName,
	selected,
	onChange,
}: CountrySelectOptionProps) => {
	return (
		<CommandItem
			value={`${countryName} +${RPNInput.getCountryCallingCode(country)}`}
			className="cursor-pointer justify-between gap-2 py-2 data-[selected='true']:bg-accent"
			onSelect={() => onChange(country)}
		>
			<div className="flex min-w-0 items-center gap-x-3">
				<FlagComponent country={country} countryName={countryName} />
				<span className="truncate text-sm text-foreground">{countryName}</span>
			</div>
			<div className="flex shrink-0 items-center gap-2">
				<span className="text-sm text-muted-foreground tabular-nums">
					{`+${RPNInput.getCountryCallingCode(country)}`}
				</span>
				<Check
					className={cn(
						'size-4 text-primary',
						selected ? 'opacity-100' : 'opacity-0',
					)}
				/>
			</div>
		</CommandItem>
	);
};

interface FlagComponentProps extends RPNInput.FlagProps {
	className?: string;
}

const FlagComponent = ({
	country,
	countryName,
	className,
}: FlagComponentProps) => {
	const Flag = flags[country];

	return (
		<span
			className={cn(
				'flex h-4 w-5 shrink-0 overflow-hidden rounded-[2px] [&_svg]:size-full [&_svg]:object-cover',
				className,
			)}
		>
			{Flag && <Flag title={countryName} />}
		</span>
	);
};

export { FlagComponent, PhoneInput };
