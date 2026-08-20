import { useTranslation } from 'react-i18next';
import type { SelectAllBranchesProps } from '../../types';
import { Checkbox } from '../checkbox';
import { Label } from '../label';

export const ToggleBranchSelection = <TFieldName extends string = string>(
	props: SelectAllBranchesProps<TFieldName>,
) => {
	const { t } = useTranslation();
	const {
		field,
		options,
		disabled,
		label = t('Barcha filiallarni tanlash'),
		id = 'select-all-branches',
		defaultValue,
	} = props;

	return (
		<div className="my-1 flex items-center gap-2">
			<Checkbox
				id={id}
				disabled={disabled || options.length === 0}
				checked={field.value?.length === options.length} // Check if all options are selected
				onCheckedChange={(checked) => {
					if (checked) field.onChange(options.map((option) => option.value));
					else field.onChange(defaultValue || []);
				}}
				title={t('Barcha filiallarni tanlash')}
				aria-label={t('Barcha filiallarni tanlash')}
			/>
			<Label className="text-sm text-foreground" htmlFor={id}>
				{t(label)}
			</Label>
		</div>
	);
};
