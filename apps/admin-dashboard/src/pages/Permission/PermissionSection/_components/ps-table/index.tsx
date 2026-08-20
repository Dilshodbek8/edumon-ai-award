import {
	handleApiError,
	usePermissionControllerRemove,
	type PermissionEntity,
} from '@esm-front/shared';
import { DataTable, useConfirm } from '@esm-front/shared-ui';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import { permissionSectionColumns } from './ps-columns';

interface Props {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly data: Array<PermissionEntity>;
	readonly isLoading: boolean;
}

export default function PermissionSectionTable({
	setOpen,
	data,
	isLoading,
}: Props): JSX.Element {
	const { t } = useTranslation();
	const confirm = useConfirm();
	const [, setId] = useQueryState('id', parseAsString);

	const deleteMutation = usePermissionControllerRemove();

	const handleDeletePermissionSection = (id: string) => {
		confirm({
			title: t("Ushbu ruxsat bo'limini o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amal ruxsat bo'limini o'chiradi."),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						toast.success(t("Ruxsat bo'limi muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({ queryKey: ['permission-sections'] });
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	const handleUpdatePermissionSection = (sectionId: string) => {
		setOpen(true);
		setId(sectionId);
	};

	const cols = permissionSectionColumns({
		handleDeletePermissionSection,
		handleUpdatePermissionSection,
	});

	return <DataTable isLoading={isLoading} columns={cols} data={data || []} />;
}
