import { useTranslationHook } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	AutoCoinTypeEnum,
	useAutoCoinTypeControllerRemove,
} from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
	useConfirm,
} from '@esm-front/shared-ui';
import type { AutoCoinTypeType } from '@esm-front/shared/types';
import { AxiosError } from 'axios';
import { Edit, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';

interface AutoCoinTypeTableColumnsProps {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function autoCoinTypeTableColumns({
	setOpen,
}: AutoCoinTypeTableColumnsProps) {
	const { t } = useTranslation();
	const deleteMutation = useAutoCoinTypeControllerRemove();
	const confirm = useConfirm();
	const [, setId] = useQueryState('id', parseAsString);
	const { translate } = useTranslationHook();

	function handleDelete(id: string) {
		confirm({
			title: t("Ushbu avtomatik coin turini o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						toast.success(t("Avtomatik coin turi muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({ queryKey: ['auto-coin-types'] });
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(err?.response?.data?.message);
						}
					},
				},
			);
		});
	}

	function handleEditCityById(id: string) {
		setOpen(true);
		setId(id);
	}

	const typeOptions = [
		{ label: t("Talaba yo'qlamasi"), value: AutoCoinTypeEnum.STUDENT_ATTANDENCE },
		{ label: t('Talaba faolligi'), value: AutoCoinTypeEnum.STUDENT_ACTIVENESS },
	];

	const inlineActions: DataTableAction<AutoCoinTypeType>[] = [
		{
			label: t('Tahrirlash'),
			icon: Edit,
			onClick: (row) => handleEditCityById(row?.id),
			variant: 'default',
		},
		{
			label: t('O‘chirish'),
			icon: Trash2,
			onClick: (row) => handleDelete(row?.id),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<AutoCoinTypeType, string>[] = [
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cellId: '0',
			cell: ({ row }) => {
				return <p>{translate(row?.original, 'name')}</p>;
			},
			width: 200,
		},
		{
			accessorKey: 'type',
			header: t('Turi'),
			cellId: '1',
			width: 200,
			cell: ({ row }) => {
				return (
					<p>
						{typeOptions.find((item) => item.value === row?.original?.type)?.label}
					</p>
				);
			},
		},
		{
			accessorKey: 'description_uz',
			header: t('Tafsilotlar'),
			cellId: '2',
			width: 200,
			cell: ({ row }) => {
				return <p>{translate(row?.original, 'description')}</p>;
			},
		},
		{
			header: t('Amallar'),
			id: 'actions',
			fixed: 'right',
			cellId: '3',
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
