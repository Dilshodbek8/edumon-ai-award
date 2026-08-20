import { useTranslationHook } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import { handleApiError, useCurrencyControllerRemove } from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
	useConfirm,
} from '@esm-front/shared-ui';
import type { CurrencyEntity } from '@esm-front/shared/types';
import {
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { Edit, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function currencyTableColumns({ setOpen }: Props) {
	const { t } = useTranslation();
	const deleteMutation = useCurrencyControllerRemove();
	const confirm = useConfirm();
	const [, setCurrencyCode] = useQueryState('currencyCode', parseAsString);
	const { translate } = useTranslationHook();

	function handleDeleteCurrencyById(id: string) {
		confirm({
			title: t("Ushbu valyutani o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amal valyutani o'chiradi."),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ currencyCode: id as 'UZS' },
				{
					onSuccess: () => {
						toast.success(t("Valyuta muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({ queryKey: ['/catalog/currency'] });
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	}

	function handleUpdateCurrencyById(id: string) {
		setOpen(true);
		setCurrencyCode(id);
	}

	const inlineActions: DataTableAction<CurrencyEntity>[] = [
		{
			label: t('Tahrirlash'),
			icon: Edit,
			onClick: (row) => handleUpdateCurrencyById(row?.currency_code),
			variant: 'default',
		},
		{
			label: t('O‘chirish'),
			icon: Trash2,
			onClick: (row) => handleDeleteCurrencyById(row?.currency_code),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<CurrencyEntity, string>[] = [
		{
			header: t('Nomi'),
			cell: ({ row }) => {
				return <p>{translate(row?.original, 'currency_name')}</p>;
			},
			cellId: '0',
			width: 200,
			fixed: 'left',
		},
		{
			header: t('Valyuta kodi'),
			cell: ({ row }) => {
				return <p>{row?.original?.currency_code}</p>;
			},
			cellId: '1',
			width: 140,
		},
		{
			header: t('Minimal valyuta'),
			cell: ({ row }) => {
				return <p>{translate(row?.original, 'minimal_currency_pair_name')}</p>;
			},
			cellId: '2',
			width: 150,
		},
		{
			header: t('Konvertatsiya kursi'),
			cell: ({ row }) => {
				return <p>{formatNumberWithSpace(row?.original?.conversion_rate)}</p>;
			},
			cellId: '3',
			width: 100,
		},
		{
			header: t('Yaratilgan sana'),
			cell: ({ row }) => {
				return <p>{formatDateLocal(row?.original?.created_at)}</p>;
			},
			cellId: '4',
			width: 150,
		},
		{
			header: t('Amallar'),
			id: 'actions',
			fixed: 'right',
			cellId: '5',
			width: 100,
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return {
		columns,
	};
}
