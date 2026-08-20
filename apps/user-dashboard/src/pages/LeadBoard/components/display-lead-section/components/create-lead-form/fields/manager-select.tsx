import {
	FormField,
	FormItem,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useMemo } from 'react';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useStaffsData from '../../../../store/useStaffsData';
import type { AddSectionFormSchemaType } from '../schema';

interface Props {
	readonly control: Control<AddSectionFormSchemaType>;
	readonly resetKey: number;
}

const ManagerSelectField = ({ control, resetKey }: Props) => {
	const { t } = useTranslation();
	const { staffs } = useStaffsData();

	const staffOptions = useMemo(() => {
		if (!Array.isArray(staffs) || staffs.length === 0) return [];
		return staffs.map((staff) => ({
			label: `${staff.first_name} ${staff.last_name}`,
			value: staff.id,
		}));
	}, [staffs]);

	return (
		<div className="relative w-full">
			<FormField
				control={control}
				name="manager_id"
				render={({ field }) => {
					return (
						<FormItem>
							<ReactSelect
								{...field}
								inputId="manager-identifier"
								key={resetKey}
								options={staffOptions}
								createURL="/staff/create"
								placeholder={t('Xodimni tanlang')}
							/>
							<FormMessage />
						</FormItem>
					);
				}}
			/>
		</div>
	);
};

export default ManagerSelectField;
