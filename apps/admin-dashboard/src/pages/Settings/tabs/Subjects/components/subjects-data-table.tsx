import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	type SubjectResponseDto,
	useSubjectControllerRemove,
} from '@esm-front/shared';
import { DataTable, useConfirm } from '@esm-front/shared-ui';
import { BrainCog } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import subjectColumns from './subject-columns';

interface ISubjectsTableProps {
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
	readonly data: SubjectResponseDto[];
	readonly isLoading: boolean;
}

export default function SubjectsTable({
	data,
	setIsOpen,
	isLoading,
}: ISubjectsTableProps) {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const confirm = useConfirm();
	const deleteMutation = useSubjectControllerRemove();

	const handleEdit = (model: SubjectResponseDto) => {
		setIsOpen(true);
		setId(model.id);
	};

	const handleDelete = (model: SubjectResponseDto) => {
		confirm({
			title: t("Ushbu mavzuni o'chirmoqchisiz"),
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
						toast.success(t("Mavzu muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({
							queryKey: ['subjects'],
						});
					},
					onError: (error) => handleApiError(error),
				},
			);
		});
	};

	const cols = subjectColumns({
		handleEdit,
		handleDelete,
	});

	return (
		<DataTable
			columns={cols}
			data={data}
			isLoading={isLoading}
			empty={{
				title: t("Mavzular ro'yhati topilmadi"),
				subtitle: t('Mavzular mavjud emas'),
				icon: <BrainCog />,
			}}
		/>
	);
}
