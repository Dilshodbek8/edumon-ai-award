import { Check, ChevronDown, X } from 'lucide-react';
import { memo } from 'react';
import type {
	ClearIndicatorProps,
	DropdownIndicatorProps,
	MultiValueRemoveProps,
	OptionProps,
} from 'react-select';
import { components } from 'react-select';
import { cn } from '../../../lib/utils';

export const DropdownIndicator = memo((props: DropdownIndicatorProps) => (
	<components.DropdownIndicator {...props}>
		<ChevronDown className="h-4 w-4 opacity-80" />
	</components.DropdownIndicator>
));
DropdownIndicator.displayName = 'DropdownIndicator';

export const ClearIndicator = memo((props: ClearIndicatorProps) => (
	<components.ClearIndicator {...props}>
		<X className="h-3.5 w-3.5 opacity-50" />
	</components.ClearIndicator>
));
ClearIndicator.displayName = 'ClearIndicator';

export const MultiValueRemove = memo((props: MultiValueRemoveProps) => (
	<components.MultiValueRemove {...props}>
		<X size={17} />
	</components.MultiValueRemove>
));
MultiValueRemove.displayName = 'MultiValueRemove';

export const Option = memo((props: OptionProps) => {
	const { isDisabled, data, isSelected } = props;
	return (
		<components.Option {...props}>
			<div
				className={cn(
					'relative flex items-center gap-x-0',
					isDisabled && 'opacity-50',
				)}
			>
				<div className="truncate font-normal text-sm max-w-sm">
					{(data as { label: string }).label}
				</div>

				{isSelected && (
					<div className="absolute right-0 z-50">
						<Check className="h-4 w-4" />
					</div>
				)}
			</div>
		</components.Option>
	);
});
Option.displayName = 'Option';
