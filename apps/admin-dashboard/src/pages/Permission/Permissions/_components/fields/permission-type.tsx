import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import { PermissionType } from '@esm-front/shared/enum';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

export default function PermissionTypeFields() {
	const { control } = useFormContext();
	const { t } = useTranslation();

	const typeOptions = Object.values(PermissionType).map((value) => ({
		label: value,
		value: value,
	}));

	return (
		<FormField
			control={control}
			name="permission_type"
			render={({ field }) => {
				return (
					<FormItem>
						<FormLabel>{t('Ruxsat turi')}</FormLabel>
						<FormControl>
							<ReactSelect
								{...field}
								placeholder={t('Ruxsat turini tanlash')}
								isSearchable={false}
								options={typeOptions}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				);
			}}
		/>
	);
}
