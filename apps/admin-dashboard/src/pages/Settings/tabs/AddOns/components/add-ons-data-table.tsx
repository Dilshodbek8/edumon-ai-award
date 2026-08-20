import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useAddOnControllerDeleteAddOn,
} from '@esm-front/shared';
import { DataTable, useConfirm } from '@esm-front/shared-ui';
import type { TAddOnsDto } from '@esm-front/shared/types';
import { BrainCog } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import addOnsDataTableColumns from './add-ons-cols';

interface IAddOnsDataTableProps {
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
	readonly data: TAddOnsDto[];
	readonly isLoading: boolean;
}

export default function AddOnsDataTable({
	data,
	setIsOpen,
	isLoading,
}: IAddOnsDataTableProps) {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const confirm = useConfirm();
	const deleteMutation = useAddOnControllerDeleteAddOn();

	const handleEdit = (addOn: TAddOnsDto) => {
		setIsOpen(true);
		setId(addOn.id);
	};

	const handleDelete = (addOn: TAddOnsDto) => {
		confirm({
			title: t("Ushbu qo'shimcha xizmatni o'chirmoqchisiz"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutateAsync(
				{
					id: addOn.id,
				},
				{
					onSuccess: () => {
						toast.success(t("Qo'shimcha xizmat muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({
							queryKey: ['add-ons'],
						});
					},
					onError: (error) => handleApiError(error),
				},
			);
		});
	};

	const cols = addOnsDataTableColumns({
		handleEdit,
		handleDelete,
	});

	return (
		<DataTable
			columns={cols}
			data={data}
			isLoading={isLoading}
			empty={{
				title: t("Qo'shimcha xizmatlar ro'yhati topilmadi"),
				subtitle: t("Hali hech qanday qo'shimcha xizmatlar mavjud emas"),
				icon: <BrainCog />,
			}}
		/>
	);
}
