import {
	handleApiError,
	useTestFolderControllerCreate,
	useTestFolderControllerUpdate,
	type CreatorType,
} from '@esm-front/shared';
import type { TestFolderFormSchemaType } from '@esm-front/shared/schema';
import { useQueryClient } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { parseAsString, useQueryState } from 'nuqs';

interface UseTestFolderSubmitProps {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly userData: {
		id: string;
		active_org_id: string;
		active_branch_id?: string;
	};
	readonly creatorType?: CreatorType;
}

function invalidateTestFolderQueries(
	queryClient: ReturnType<typeof useQueryClient>,
) {
	queryClient.invalidateQueries({
		queryKey: ['/api/test-folder'],
		exact: false,
	});
	queryClient.invalidateQueries({
		queryKey: ['/api/test-folder/tree'],
		exact: false,
	});
}

export function useTestFolderSubmit({
	setOpen,
	userData,
	creatorType = 'CLIENT',
}: UseTestFolderSubmitProps) {
	const { t } = useTranslation();
	const { reset } = useFormContext<TestFolderFormSchemaType>();
	const queryClient = useQueryClient();

	const createMutation = useTestFolderControllerCreate();
	const updateMutation = useTestFolderControllerUpdate();

	const [id, setId] = useQueryState('folder_id', parseAsString.withDefault(''));

	function onSubmit(values: TestFolderFormSchemaType) {
		const isAdmin = creatorType === 'ADMINISTRATION';
		const payload = {
			name: values.name,
			description: values.description || undefined,
			org_id: userData?.active_org_id as string,
			created_by: userData!.id,
			creator_type: creatorType,
			subject_id: values.subject_id,
			parent_folder_id: values.parent_folder_id || undefined,
			course_id: isAdmin ? undefined : values.course_id || undefined,
			branches: isAdmin ? [] : values.branches || [],
		};

		if (id) {
			updateMutation.mutate(
				{
					id,
					data: payload,
				},
				{
					onSuccess: () => {
						invalidateTestFolderQueries(queryClient);
						toast.success(t("To'plam muvaffaqiyatli yangilandi"));
						reset({}, { keepValues: true });
						setId(null);
						setOpen(false);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						invalidateTestFolderQueries(queryClient);
						toast.success(t("To'plam muvaffaqiyatli yaratildi"));
						reset();
						setOpen(false);
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	return {
		onSubmit,
		isPending: updateMutation.isPending || createMutation.isPending,
	};
}
