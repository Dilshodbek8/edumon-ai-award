import { usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Badge,
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { ISyllabusType } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { EditIcon, EyeIcon, Trash2Icon } from 'lucide-react';
import { type Dispatch, type SetStateAction, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useDeleteSyllabus } from '../../hooks/use-delete-syllabus';

export function useSyllabusTableColumns({
	setOpen,
}: {
	setOpen: Dispatch<SetStateAction<boolean>>;
}) {
	/** Translations */
	const { t } = useTranslation();
	/** Query & Params */
	const navigate = useNavigate();

	const [, setId] = useQueryState('id', parseAsString);

	const { page, take } = usePagination();

	/** Handle Delete Syllabus Function */
	const { handleDeleteSyllabus } = useDeleteSyllabus();

	const inlineActions: DataTableAction<ISyllabusType>[] = useMemo(
		() => [
			{
				icon: EyeIcon,
				label: t('Batafsil'),
				onClick(row) {
					navigate(`/learning-hub/courses/syllabus-theme/${row.id}`);
				},
			},
			{
				icon: EditIcon,
				label: t('Tahrirlash'),
				onClick: (row) => {
					setId(row.id);
					setOpen(true);
				},
			},
			{
				icon: Trash2Icon,
				label: t('O’chirish'),
				onClick: (row) => handleDeleteSyllabus(row.id),
				variant: 'destructive',
			},
		],
		[t, navigate, setId, setOpen, handleDeleteSyllabus],
	);

	const columns: ExtendedColumnDef<ISyllabusType, string>[] = useMemo(
		() => [
			{
				accessorKey: 'order',
				header: 'Nº',
				cell: ({ row }) => {
					return calculatePaginatedRowIndex({
						rowIndex: row?.index,
						take,
						page,
					});
				},
				width: 30,
				cellId: '0',
			},
			{
				accessorKey: 'name',
				header: t("O'quv rejasining nomi"),
				cellId: '1',
				cell: ({ row }) => {
					return <EllipsesText name={row?.original?.name} />;
				},
				width: 250,
			},
			{
				accessorKey: 'can_be_shared',
				cell: ({ row }) => {
					if (row.original.can_be_shared) {
						return (
							<Badge variant="outline" className="bg-green-500 text-white">
								<span className="mx-2">{t("Umumiy o'quv rejasi")}</span>
							</Badge>
						);
					}
					return (
						<Badge variant="destructive" className="bg-red-500 text-white">
							<span className="mx-2">{t("Shaxsiy o'quv rejasi")}</span>
						</Badge>
					);
				},
				header: t('Holati'),
				cellId: '2',
				width: 200,
			},
			{
				accessorKey: 'actions',
				header: () => <span className="block text-center">{t('Amallar')}</span>,
				cellId: '3',
				width: 150,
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
}
