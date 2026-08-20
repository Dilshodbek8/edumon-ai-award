import type { TestResponseDto } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useDeleteTests } from '../hooks/useDeleteTests';

export type TestsTableRow = TestResponseDto & {
	_count?: { questions: number };
};

export function TestsColumn() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { take, page } = usePagination();

	const { deleteTestById } = useDeleteTests();

	const inlineActions: DataTableAction<TestsTableRow>[] = [
		{
			icon: EditIcon,
			label: t('Tahrirlash'),
			variant: 'default',
			onClick: (row) => navigate(`/tests/create?testId=${row?.id}`),
		},
		{
			label: t("O'chirish"),
			variant: 'destructive',
			icon: Trash2,
			onClick: (row) => deleteTestById(row.id),
		},
	];

	const columns: ExtendedColumnDef<TestsTableRow, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'No',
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
			cellId: '1',
			accessorKey: 'name',
			header: t('Test nomi'),
			cell: ({ row }) => {
				return (
					<EllipsesText side="bottom" align="center" name={row?.original?.name} />
				);
			},
			width: 250,
		},
		{
			cellId: '2',
			accessorKey: 'test_type',
			header: t('Test turi'),
			cell: ({ row }) => {
				const testType = row?.original?.test_type;
				const typeLabels: Record<string, string> = {
					GENERAL: t('Umumiy testlar'),
					IELTS_ACADEMIC: 'IELTS',
				};
				return <span>{typeLabels[testType as string] || testType}</span>;
			},
			width: 120,
		},
		{
			cellId: '3',
			accessorKey: 'course_id',
			width: 250,
			header: t('Kurs nomi'),
			cell: ({ row }) => {
				if (row?.original?.course_id && row?.original?.course?.name) {
					return (
						<EllipsesText
							side="bottom"
							align="center"
							name={row.original.course.name}
						/>
					);
				}
				return <MinusIcon />;
			},
		},
		{
			cellId: '4',
			accessorKey: 'created_at',
			header: t('Yaratilgan sana'),
			cell: ({ row }) => {
				return (
					<span>
						{row?.original?.created_at
							? formatDateLocal(row.original.created_at)
							: null}
					</span>
				);
			},
			width: 150,
		},
		{
			cellId: '5',
			accessorKey: '_count',
			header: t('Savollar soni'),
			cell: ({ row }) => {
				return <span>{row?.original?._count?.questions}</span>;
			},
			width: 100,
		},
		{
			cellId: '6',
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 100,
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions variant="inline" actions={inlineActions} row={row} />
				);
			},
		},
	];

	return { columns };
}
