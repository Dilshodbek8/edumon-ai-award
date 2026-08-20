import {
	forwardRef,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from 'react';
import type { ActionMeta, MultiValue, SingleValue } from 'react-select';
import SelectComponent from 'react-select';

import {
	ClearIndicator,
	DropdownIndicator,
	MultiValueRemove,
	Option,
} from './components/wrap';

import { useDeviceWidth } from '@esm-front/shared/hooks';
import { Loader2, RefreshCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { OptionType, SelectProps } from '../../types';
import { Button } from '../button';
import {
	defaultClassNames,
	defaultStyles,
} from './helpers/define-react-select-styles';

const DEFAULT_STYLES = {
	styles: defaultStyles,
	classNames: defaultClassNames,
};

const ReactSelectComponent = forwardRef<
	React.ElementRef<typeof SelectComponent>,
	SelectProps
>((props, ref) => {
	const { isMobile } = useDeviceWidth();
	const {
		value,
		onChange,
		options = [],
		createURL,
		isMulti = false,
		isSearchable = true,
		refetchAfterRedirect,
		isDisabled,
		menuPortalTarget,
		...rest
	} = props;

	const { t } = useTranslation();
	const id = useId();

	// For multi-select: fully control menu state to prevent any external
	// re-render (e.g. useFieldArray.append()) from closing the dropdown.
	const [multiMenuOpen, setMultiMenuOpen] = useState(false);
	const selectingRef = useRef(false);

	const handleChange = useCallback(
		(newValue: unknown, _actionMeta: ActionMeta<unknown>) => {
			const selectedOption = newValue as
				| MultiValue<OptionType>
				| SingleValue<OptionType>
				| null;

			if (!selectedOption) {
				onChange?.(undefined);
				return;
			}

			if (isMulti) {
				selectingRef.current = true;
				const selectedValues = (selectedOption as OptionType[]).map(
					(option) => option.value,
				);
				onChange?.(selectedValues as string[] | number[]);
			} else {
				const selectedValue = (selectedOption as OptionType).value;
				onChange?.(selectedValue);
			}
		},
		[isMulti, onChange],
	);

	const containerRef = useRef<HTMLDivElement>(null);

	const handleMenuOpen = useCallback(() => setMultiMenuOpen(true), []);

	const handleMenuClose = useCallback(() => {
		// If we're in the middle of a selection, the close was triggered by
		// a parent re-render (e.g. useFieldArray.append) not by the user.
		// Force the menu back open.
		if (selectingRef.current) {
			selectingRef.current = false;
			setMultiMenuOpen(true);
			return;
		}
		setMultiMenuOpen(false);
	}, []);

	// Close multi-select menu on click outside (control + portal menu)
	useEffect(() => {
		if (!isMulti || !multiMenuOpen) return;
		const handlePointerDown = (e: PointerEvent) => {
			const target = e.target as HTMLElement | null;
			if (!target) return;
			// Inside the select control wrapper
			if (containerRef.current?.contains(target)) return;
			// Inside the portaled menu (role="listbox" or react-select menu class)
			if (target.closest('[role="listbox"], [role="option"], [class*="-menu"]'))
				return;
			setMultiMenuOpen(false);
		};
		document.addEventListener('pointerdown', handlePointerDown, true);
		return () =>
			document.removeEventListener('pointerdown', handlePointerDown, true);
	}, [isMulti, multiMenuOpen]);

	const selectedValue = useMemo(() => {
		if (isMulti) {
			if (!value || !Array.isArray(value)) return [];
			return (
				options?.filter((option) =>
					(value as (string | number)[]).includes(option.value),
				) || []
			);
		}

		return options?.find((option) => option.value === value) || undefined;
	}, [value, options, isMulti]);

	const patchedProps = {
		...rest,
		isOptionDisabled: rest.isOptionDisabled
			? (option: unknown) =>
					(rest.isOptionDisabled as (option: OptionType) => boolean)(
						option as OptionType,
					)
			: undefined,
	};

	return (
		<div ref={containerRef}>
		<SelectComponent
			instanceId={id}
			value={selectedValue}
			ref={ref}
			onChange={handleChange}
			isMulti={isMulti}
			closeMenuOnSelect={!isMulti}
			blurInputOnSelect={!isMulti}
			hideSelectedOptions={false}
			isDisabled={isDisabled}
			options={options}
			unstyled
			menuPlacement="auto"
			menuPortalTarget={menuPortalTarget ?? document.body}
			{...(isMulti
				? {
						menuIsOpen: multiMenuOpen,
						onMenuOpen: handleMenuOpen,
						onMenuClose: handleMenuClose,
					}
				: {})}
			isSearchable={!isMobile && isSearchable}
			loadingMessage={() => (
				<div className="text-center text-sm text-muted-foreground font-normal flex items-center gap-2 flex-col">
					<Loader2 className="animate-spin text-primary" />
					{t('Yuklanmoqda...')}
				</div>
			)}
			components={{
				DropdownIndicator,
				ClearIndicator,
				MultiValueRemove,
				Option,
				NoOptionsMessage: () => (
					<div className="bg-muted p-4 text-center rounded-md gap-3 flex flex-col items-center justify-center">
						<span className="text-muted-foreground text-sm font-normal">
							{t("Ma'lumotlar topilmadi")}
						</span>
						<div className="flex items-center justify-center gap-3 flex-wrap">
							{createURL && (
								<Link to={createURL} target="_blank">
									<Button
										size="sm"
										variant="default"
										type="button"
										className="font-medium text-xs transition-all duration-200"
									>
										{t("Yangi qo'shish")}
									</Button>
								</Link>
							)}

							{refetchAfterRedirect && (
								<Button
									size="sm"
									icon={
										<RefreshCcw className="transition-transform group-hover:rotate-180 duration-500" />
									}
									variant="outline"
									type="button"
									className="group font-medium text-xs hover:bg-primary hover:text-primary-foreground transition-all duration-200 [&_svg:not([class*='size-'])]:size-3.5"
									onClick={refetchAfterRedirect}
								>
									{t('Yangilash')}
								</Button>
							)}
						</div>
					</div>
				),
			}}
			{...DEFAULT_STYLES}
			{...patchedProps}
		/>
		</div>
	);
});

ReactSelectComponent.displayName = 'ReactSelect';

export const ReactSelect = ReactSelectComponent;
