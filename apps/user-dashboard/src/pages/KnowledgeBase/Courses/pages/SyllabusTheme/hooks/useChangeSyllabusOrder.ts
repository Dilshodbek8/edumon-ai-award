import {
	handleApiError,
	useSyllabusControllerUpdateSyllabus,
} from '@esm-front/shared';
import type {
	ISyllabusType,
	ResultUseQuerySyllabusThemeType,
} from '@esm-front/shared/types';
import { queryClient } from '@user-dashboard/main';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

interface UseChangeSyllabusOrderProps {
	readonly curriculumData: ISyllabusType | undefined;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly themes: Omit<ResultUseQuerySyllabusThemeType, 'meta'>;
}

export const useChangeSyllabusOrder = ({
	curriculumData,
	setOpen,
	themes,
}: UseChangeSyllabusOrderProps) => {
	const { t } = useTranslation();
	const patchMutation = useSyllabusControllerUpdateSyllabus({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['syllabus-themes'],
				});
				setOpen(false);
				toast.success(t('Muvaffaqiyatli yagilandi'));
			},
			onError: (err) => handleApiError(err),
		},
	});

	const params = useParams<{ id: string }>();

	function onSubmit() {
		if (!curriculumData || !params?.id) return;

		patchMutation.mutate({
			data: {
				can_be_shared: curriculumData.can_be_shared,
				course_id: curriculumData.course_id,
				name: curriculumData.name,
				themes: themes?.data,
				type: curriculumData.type,
			},
			id: params.id,
		});
	}

	return {
		onSubmit,
		isPending: patchMutation.isPending,
	};
};
