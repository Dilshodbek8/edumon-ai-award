import {
	cn,
	FormControl,
	FormDescription,
	FormItem,
	FormLabel,
	FormMessage,
} from '@esm-front/shared-ui';
import { useState } from 'react';
import type { ControllerRenderProps } from 'react-hook-form';
import type { FormFieldOption, FormFieldType } from '../../types/forms';

type Props = {
	field: ControllerRenderProps;
	type: FormFieldType;
	label?: string;
	description?: string;
	options: FormFieldOption[];
};

export const ProvidersSelectBox = ({
	field,
	label,
	description,
	options,
}: Props) => {
	const [selected, setSelected] = useState<string>(field.value || '');

	return (
		<FormItem className="w-full">
			{label && <FormLabel>{label}</FormLabel>}
			<FormControl>
				<div
					role="radiogroup"
					className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
				>
					{options.map((option) => {
						const isActive = selected === option.value;
						return (
							<button
								type="button"
								role="radio"
								aria-checked={isActive}
								key={option.value}
								onClick={() => {
									field.onChange(option.value);
									setSelected(option.value);
								}}
								className={cn(
									'group relative flex flex-col items-center justify-center gap-3 rounded-2xl border-2 p-5 transition-all duration-200 md:p-6',
									'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
									isActive
										? 'border-primary bg-primary/5 shadow-[0_4px_20px_-8px_hsl(var(--primary)/0.4)]'
										: 'border-border bg-background hover:border-primary/40',
								)}
							>
								<span
									aria-hidden
									className={cn(
										'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
										isActive
											? 'border-primary bg-primary'
											: 'border-muted-foreground/40 bg-transparent group-hover:border-primary/60',
									)}
								>
									{isActive && (
										<span className="h-2 w-2 rounded-full bg-primary-foreground" />
									)}
								</span>
								<span
									className={cn(
										'text-center font-semibold text-base md:text-lg transition-colors',
										isActive ? 'text-foreground' : 'text-foreground/85',
									)}
								>
									{option.label}
								</span>
							</button>
						);
					})}
				</div>
			</FormControl>
			{description && <FormDescription>{description}</FormDescription>}
			<FormMessage />
		</FormItem>
	);
};
