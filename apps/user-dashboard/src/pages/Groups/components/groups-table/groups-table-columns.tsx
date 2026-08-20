import { PermissionAction, PermissionType } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type { GroupData } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { Edit, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PermissionChecker from '../../../../components/permission-handler/permissionChecker';
import { useDeleteGroup } from '../../hooks/useDeleteGroup';

function groupTableColumns() {
	const { t } = useTranslation();
	const { take, page } = usePagination();
	const navigate = useNavigate();

	const update = (id: string) => {
		navigate(`/groups/create?id=${id}`);
	};

	const { handleDeleteGroup } = useDeleteGroup();

	const canUpdateGroup = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.GROUP,
	});
	const canDeleteGroup = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.GROUP,
	});

	const inlineActions: DataTableAction<GroupData>[] = [
		...(canUpdateGroup
			? [
					{
						icon: Edit,
						label: t('Tahrirlash'),
						onClick: (row: GroupData) => update(row?.id),
					},
				]
			: []),
		...(canDeleteGroup
			? [
					{
						icon: Trash2,
						label: t("O'chirish"),
						variant: 'destructive' as const,
						onClick: (row: GroupData) => handleDeleteGroup(row?.id),
					},
				]
			: []),
	];

	// Table columns
	const columns: ExtendedColumnDef<GroupData, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			fixed: 'left',
			cell: ({ row }) => {
				return calculatePaginatedRowIndex({
					rowIndex: row?.index,
					take,
					page,
				});
			},
		},
		{
			accessorKey: 'name',
			cellId: '1',
			width: 300,
			header: t('Guruh nomi'),
			cell: ({ row }) => {
				return <EllipsesText name={row?.original?.name} />;
			},
		},
		{
			accessorKey: 'course_id',
			cellId: '2',
			width: 300,
			header: t('Kurslar'),
			cell: ({ row }) => {
				if (row?.original?.course) {
					return <EllipsesText name={row?.original?.course?.name} />;
				}
				return <MinusIcon />;
			},
		},
		{
			accessorKey: 'teacher_id',
			cellId: '3',
			width: 250,
			header: t("O'qituvchi"),
			cell: ({ row }) => {
				return (
					<span>
						{row?.original?.teacher ? (
							`${row?.original?.teacher?.first_name} ${row?.original?.teacher?.last_name}`
						) : (
							<MinusIcon />
						)}
					</span>
				);
			},
		},
		{
			accessorKey: 'status',
			cellId: '4',
			width: 200,
			header: t('Guruh holati'),
			cell: ({ row }) => {
				return <GroupOfStudentBadge status={row?.original?.status} />;
			},
		},
		{
			accessorKey: 'started_at',
			cellId: '5',
			width: 200,
			header: () => {
				return (
					<span>
						{t('Dan')} - {t('Gacha')}
					</span>
				);
			},
			cell: ({ row }) => {
				return (
					<>
						{formatDateLocal(row?.original?.started_at)} {'-'}&nbsp;
						{formatDateLocal(row?.original?.completed_at)}
					</>
				);
			},
		},

		{
			accessorKey: 'room_id',
			cellId: '6',
			width: 200,
			header: t('Xonalar'),
			cell: ({ row }) => {
				return (
					<span>
						{row?.original?.room ? `${row?.original?.room?.name}` : <MinusIcon />}
					</span>
				);
			},
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			cellId: '7',
			width: 100,
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} variant="inline" actions={inlineActions} />
				);
			},
		},
	];
	return { columns: columns };
}

export default groupTableColumns;
