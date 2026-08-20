import type { ClassNamesConfig, GroupBase, StylesConfig } from 'react-select';
import { cn } from '../../../lib/utils';

export const createClassNames = (
	classNames: ClassNamesConfig,
): ClassNamesConfig => {
	return {
		clearIndicator: (state) =>
			cn('p-1 rounded-md', classNames?.clearIndicator?.(state)),
		container: (state) => cn(classNames?.container?.(state)),
		control: (state) =>
			cn(
				'flex !min-h-10 w-full rounded-md border border-input bg-background pl-3 py-1 pr-1 gap-1 text-sm font-normal shadow-sm transition-colors hover:cursor-pointer',
				'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring focus-visible:shadow-md',
				state.isDisabled && 'cursor-not-allowed opacity-50',
				state.isFocused && 'ring-2 ring-ring/50 border-ring shadow-sm',
				'data-[invalid=true]:border-destructive data-[invalid=true]:ring-destructive/50',
				classNames?.control?.(state),
			),
		dropdownIndicator: (state) =>
			cn('p-1 rounded-md', classNames?.dropdownIndicator?.(state)),
		group: (state) => cn(classNames?.group?.(state)),
		groupHeading: (state) =>
			cn(
				'py-2 px-1 text-secondary-foreground text-sm !font-normal',
				classNames?.groupHeading?.(state),
			),
		indicatorsContainer: (state) =>
			cn('gap-1', classNames?.indicatorsContainer?.(state)),
		indicatorSeparator: (state) =>
			cn('bg-border', classNames?.indicatorSeparator?.(state)),
		input: (state) => cn(classNames?.input?.(state)),
		loadingIndicator: (state) =>
			cn(
				'flex items-center justify-center h-4 w-4 opacity-50',
				classNames?.loadingIndicator?.(state),
			),
		loadingMessage: (state) =>
			cn(
				'text-accent-foreground p-2 bg-accent rounded-md',
				classNames?.loadingMessage?.(state),
			),
		menu: (state) =>
			cn(
				'p-1 mt-1 border bg-popover shadow-md !z-50 rounded-md text-popover-foreground',
				classNames?.menu?.(state),
			),
		menuList: (state) => cn(classNames?.menuList?.(state)),
		menuPortal: (state) => cn(classNames?.menuPortal?.(state)),
		multiValue: (state) =>
			cn(
				'inline-flex items-center gap-2 rounded-md border border bg-background text-secondary-foreground hover:bg-secondary/80 px-1.5 py-0.5 text-xs !font-normal transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
				classNames?.multiValue?.(state),
			),
		multiValueLabel: (state) => cn(classNames?.multiValueLabel?.(state)),
		multiValueRemove: (state) =>
			cn(
				classNames?.multiValueRemove?.(state),
				'p-1 rounded-md w-5 h-5 hover:text-destructive border rounded-full cursor-pointer transition-colors hover:border-destructive/20',
			),
		noOptionsMessage: (state) =>
			cn(
				'text-accent-foreground p-2 bg-accent border border-dashed border-border rounded-sm',
				classNames?.noOptionsMessage?.(state),
			),
		option: (state) =>
			cn(
				'hover:cursor-pointer hover:bg-accent hover:text-accent-foreground p-2 rounded-sm font-normal text-sm select-none !outline-none mt-0.5',
				state.isFocused && 'active:bg-accent/90 bg-accent text-accent-foreground',
				state.isDisabled && 'pointer-events-none opacity-50',
				state.isSelected && 'bg-accent',
				classNames?.option?.(state),
			),
		placeholder: (state) =>
			cn('text-sm text-muted-foreground truncate', classNames?.placeholder?.(state)),
		singleValue: (state) => cn(classNames?.singleValue?.(state)),
		valueContainer: (state) => cn('gap-1', classNames?.valueContainer?.(state)),
	};
};

export const defaultClassNames = createClassNames({});

export const defaultStyles: StylesConfig<
	unknown,
	boolean,
	GroupBase<unknown>
> = {
	input: (base) => ({
		...base,
		'input:focus': {
			boxShadow: 'none',
		},
	}),
	multiValueLabel: (base) => ({
		...base,
		whiteSpace: 'normal',
		overflow: 'visible',
	}),
	control: (base) => ({
		...base,
		fontWeight: 400,
	}),
	menu: (base) => ({
		...base,
		zIndex: '10',
	}),
	menuPortal: (base) => ({
		...base,
		zIndex: 9999,
		pointerEvents: 'auto' as const,
	}),
	menuList: (base) => ({
		...base,
		background: 'var(--background)',
		'::-webkit-scrollbar': {
			background: 'transparent',
		},
		'::-webkit-scrollbar-track': {
			background: 'transparent',
		},
		'::-webkit-scrollbar-thumb': {
			background: 'hsl(var(--border))',
		},
		'::-webkit-scrollbar-thumb:hover': {
			background: 'transparent',
		},
	}),
};
