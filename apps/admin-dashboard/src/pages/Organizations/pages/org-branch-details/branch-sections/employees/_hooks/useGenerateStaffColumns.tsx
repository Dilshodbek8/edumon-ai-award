import type { ExtendedColumnDef } from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';

export function useGenerateStaffColumns() {
	const { t } = useTranslation();

	// Define columns
	const columns: ExtendedColumnDef<StaffType, string>[] = [
		{
			accessorKey: 'first_name',
			header: t('Xodim ismi'),
		},
		{
			accessorKey: 'last_name',
			header: t('Xodim familyasi'),
		},
		{
			accessorKey: 'phone_number',
			header: t('Xodim telefon raqami'),
			cell: ({ row }) => {
				return <p>{formatPhoneNumberIntl(row?.original?.phone_number)}</p>;
			},
		},
	];

	return columns;
}
