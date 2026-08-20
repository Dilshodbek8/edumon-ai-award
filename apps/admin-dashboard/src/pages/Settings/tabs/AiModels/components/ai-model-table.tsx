import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useAiModelsControllerRemove,
} from '@esm-front/shared';
import { DataTable, useConfirm } from '@esm-front/shared-ui';
import type { AIModelType } from '@esm-front/shared/types';
import { BrainCog } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import aiModelColumns from './ai-model-cols';

interface IAiModelTableProps {
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
	readonly data: AIModelType[];
	readonly isLoading: boolean;
}

export default function AiModelTable({
	data,
	setIsOpen,
	isLoading,
}: IAiModelTableProps) {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const confirm = useConfirm();
	const deleteMutation = useAiModelsControllerRemove();

	const handleEdit = (model: AIModelType) => {
		setIsOpen(true);
		setId(model.id);
	};

	const handleDelete = (model: AIModelType) => {
		confirm({
			title: t("Ushbu ai modelni o'chirmoqchisiz"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate(
				{
					id: model.id,
				},
				{
					onSuccess: () => {
						toast.success(t("AI model muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({
							queryKey: ['ai-models'],
						});
					},
					onError: (error) => handleApiError(error),
				},
			);
		});
	};

	const cols = aiModelColumns({
		handleEdit,
		handleDelete,
	});

	return (
		<DataTable
			columns={cols}
			data={data}
			isLoading={isLoading}
			empty={{
				title: t("Ai modellar ro'yhati topilmadi"),
				subtitle: t('Ai modeller mavjud emas'),
				icon: <BrainCog />,
			}}
		/>
	);
}
