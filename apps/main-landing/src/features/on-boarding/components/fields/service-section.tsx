import {
	FormControl,
	FormDescription,
	FormItem,
	FormLabel,
	FormMessage,
	RadioGroup,
	RadioGroupItem,
} from '@esm-front/shared-ui';
import type { ControllerRenderProps } from 'react-hook-form';
import type { FormFieldOption } from '../../types/forms';

type Props = {
	field: ControllerRenderProps;
	label?: string;
	description?: string;
	options: FormFieldOption[];
};

export const OrgTypeField = ({ field, label, description, options }: Props) => {
	return (
		<FormItem className="w-full">
			{label && <FormLabel>{label}</FormLabel>}
			<FormControl>
				<FormControl>
					<RadioGroup
						onValueChange={field.onChange}
						defaultValue={field.value}
						className="flex w-full items-center justify-between gap-4 sm:flex-row flex-col"
					>
						{options?.map(({ label, value }) => {
							return (
								<FormItem
									key={value}
									className="flex items-center gap-2 space-y-1 rounded-lg border bg-background p-4"
								>
									<RadioGroupItem id={value} value={value} />
									<FormLabel htmlFor={value} className="font-medium">
										{label}
									</FormLabel>
								</FormItem>
							);
						})}
					</RadioGroup>
				</FormControl>
			</FormControl>
			{description && <FormDescription>{description}</FormDescription>}
			<FormMessage />
		</FormItem>
	);
};
