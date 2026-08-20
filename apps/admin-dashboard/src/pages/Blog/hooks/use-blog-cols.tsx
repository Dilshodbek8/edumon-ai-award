import { useTranslationHook, usePagination } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useBlogControllerRemove,
} from '@esm-front/shared';
import {
	DataTableActions,
	useConfirm,
	type DataTableAction,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TBlog } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { Edit, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';

export function useBlogCols() {
	const { t } = useTranslation();
	const { page, take } = usePagination();
	const confirm = useConfirm();
	const navigate = useNavigate();
	const { mutate, isPending } = useBlogControllerRemove();
	const { translate } = useTranslationHook();

	function handleDeleteBlog(id: string) {
		confirm({
			isPending,
			title: t('Haqiqatan ham bu blogni oʻchirib tashlamoqchimisiz ?'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			mutate(
				{ id },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['blogs'] });
						toast.success(t("Muvaffaqiyatli o'chirildi"));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	}

	const inlineActions: DataTableAction<TBlog>[] = [
		{
			label: t('Tahrirlash'),
			icon: Edit,
			onClick: (row) => {
				navigate(`/blog/create/?id=${row.id}`);
			},
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			variant: 'destructive',
			onClick: (row) => {
				handleDeleteBlog(row.id?.toString());
			},
		},
	];

	const cols: ExtendedColumnDef<TBlog, string>[] = [
		{
			header: 'Nº',
			cellId: '0',
			width: 20,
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
			accessorKey: 'title',
			header: t('Sarlavha'),
			cellId: '1',
			width: 230,
			cell: ({ row }) => {
				return <p className="font-medium">{translate(row?.original, 'title')}</p>;
			},
		},

		{
			accessorKey: 'actions',
			cellId: '2',
			width: 100,
			header: t('Amallar'),
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions actions={inlineActions} row={row} variant="inline" />
				);
			},
		},
	];

	return cols;
}
