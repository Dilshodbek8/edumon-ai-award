import { PermissionAction, PermissionType } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TCourse } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	capitalize,
	formatCurrency,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { EditIcon, EyeIcon, Trash2 } from 'lucide-react';
import { type Dispatch, type SetStateAction, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PermissionChecker from '../../../../../components/permission-handler/permissionChecker';
import { useCourseDelete } from '../../hooks/useCourseDelete';

interface Props {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export const courseDataTableCols = ({ setOpen }: Props) => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);

	const { page, take } = usePagination();

	const handleUpdateCourse = (id: string) => {
		setOpen(true);
		setId(id);
	};

	const { handleDeleteCourse } = useCourseDelete();
	const navigate = useNavigate();

	const canUpdateCourse = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.COURSE,
	});
	const canDeleteCourse = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.COURSE,
	});

	const inlineActions: DataTableAction<TCourse>[] = useMemo(
		() => [
			{
				icon: EyeIcon,
				label: t('Batafsil'),
				onClick: (row) => navigate(`/learning-hub/courses/${row.id}`),
			},
			...(canUpdateCourse
				? [
						{
							icon: EditIcon,
							onClick: (row: TCourse) => handleUpdateCourse(row.id),
							label: t('Tahrirlash'),
						},
					]
				: []),
			...(canDeleteCourse
				? [
						{
							icon: Trash2,
							onClick: (row: TCourse) => handleDeleteCourse(row.id),
							label: t("O'chirish"),
							variant: 'destructive' as const,
						},
					]
				: []),
		],
		[
			t,
			navigate,
			handleUpdateCourse,
			handleDeleteCourse,
			canUpdateCourse,
			canDeleteCourse,
		],
	);

	const columns: ExtendedColumnDef<TCourse, string[]>[] = useMemo(
		() => [
			{
				cellId: '0',
				accessorKey: 'order',
				header: 'Nº',
				width: 30,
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
				width: 250,
				cell: ({ row }) => {
					return <EllipsesText name={row?.original?.name} />;
				},
				header: t('Kurs nomi'),
			},
			{
				accessorKey: 'course_type',
				width: 150,
				cell: ({ row }) => {
					return (
						<p className="text-sm capitalize">
							{capitalize(row.original.course_type)}
						</p>
					);
				},
				header: t('Kurs turi'),
				cellId: '2',
			},
			{
				accessorKey: 'course_duration',
				width: 150,
				cell: ({ row }) => {
					return (
						<p className="text-sm capitalize">
							{row.original.course_duration} Oy&nbsp;
						</p>
					);
				},
				cellId: '3',
				header: t('Kurs davomiyligi'),
			},
			{
				accessorKey: 'cost',
				cellId: '4',
				width: 190,
				cell: ({ row }) => {
					return <p>{formatCurrency(row.original?.cost, 'uz-UZ', 'UZS', 0)}</p>;
				},
				header: t('Kurs narxi'),
			},
			{
				accessorKey: 'created_at',
				cellId: '5',
				width: 150,
				cell: ({ row }) => {
					return (
						<p className="text-sm capitalize">
							{formatDateLocal(row?.original?.created_at as string)}
						</p>
					);
				},
				header: t('Sana'),
			},
			{
				header: () => <span className="block text-center">{t('Amallar')}</span>,
				id: 'actions',
				cellId: '6',
				width: 120,
				fixed: 'right',
				cell: ({ row }) => {
					return (
						<DataTableActions row={row} actions={inlineActions} variant="inline" />
					);
				},
			},
		],
		[t, page, take, inlineActions],
	);

	return {
		columns,
	};
};
