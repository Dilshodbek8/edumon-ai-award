import { PermissionAction, PermissionType } from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { Archive, EyeIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { useNavigate } from 'react-router-dom';
import PermissionChecker from '../../../components/permission-handler/permissionChecker';
import { useStaffArchiveActions } from '../_components/archived-staff/use-staff-archive-actions';

export function useGenerateStaffColumns() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { archiveStaff } = useStaffArchiveActions();

	const canArchiveStaff = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.STAFF,
	});

	const inlineActions: DataTableAction<StaffType>[] = [
		{
			label: t('Batafsil'),
			icon: EyeIcon,
			onClick: (row) => navigate(`/staff/${row.id}`),
		},
		...(canArchiveStaff
			? [
					{
						label: t('Arxivlash'),
						icon: Archive,
						onClick: (row: StaffType) =>
							archiveStaff(
								row.id,
								`${row.first_name ?? ''} ${row.last_name ?? ''}`.trim(),
							),
						variant: 'destructive' as const,
					},
				]
			: []),
	];

	const columns: ExtendedColumnDef<StaffType, string>[] = [
		{
			accessorKey: 'first_name',
			header: t('Xodim ismi'),
			width: 230,
			cellId: '0',
		},
		{
			cellId: '1',
			width: 230,
			accessorKey: 'last_name',
			header: t('Xodim familyasi'),
		},
		{
			cellId: '2',
			width: 230,
			accessorKey: 'phone_number',
			header: t('Xodim telefon raqami'),
			cell: ({ row }) => {
				return <p>{formatPhoneNumberIntl(row?.original?.phone_number)}</p>;
			},
		},
		{
			cellId: '3',
			width: 100,
			fixed: 'right',
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return columns;
}
