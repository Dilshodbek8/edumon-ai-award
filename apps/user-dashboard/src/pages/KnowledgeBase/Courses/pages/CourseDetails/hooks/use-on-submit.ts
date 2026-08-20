import {
	type CreateSyllabusDto,
	handleApiError,
	SyllabusType,
	useSyllabusControllerCreateSyllabus,
	useSyllabusControllerUpdateSyllabus,
} from '@esm-front/shared';
import type { ISyllabusType } from '@esm-front/shared/types';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { CourseSchemaType } from '../_schema/course-schema';

interface UseOnSubmitProps {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export const useOnSubmit = ({ setOpen }: UseOnSubmitProps) => {
	const postMutation = useSyllabusControllerCreateSyllabus<ISyllabusType>();
	const patchMutation = useSyllabusControllerUpdateSyllabus();
	const { reset } = useFormContext<CourseSchemaType>();
	const { userData } = useUserStore();
	const navigate = useNavigate();
	const { t } = useTranslation();
	const params = useParams<{ id: string }>();
	const [id, setId] = useQueryState('id', parseAsString);

	const onSubmit = (values: CourseSchemaType) => {
		if (!params?.id || !userData?.worker_id) return;

		/** payload  */
		const payload: CreateSyllabusDto = {
			...values,
			course_id: params.id,
			type: values?.can_be_shared ? SyllabusType.GENERAL : SyllabusType.CUSTOM,
			teacher_id: userData.worker_id,
			can_be_shared: values?.can_be_shared,
		};
		if (id) {
			patchMutation.mutate(
				{
					data: {
						...payload,
						themes: [],
					},
					id,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['syllabus'] });
						setOpen(false);
						reset();
						toast.success(t("O'quv rejasi muvaffaqiyatli o'zgartirildi"));
						setId(null);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			postMutation.mutate(
				{
					data: payload,
				},
				{
					onSuccess: (data): void => {
						queryClient.invalidateQueries({ queryKey: ['syllabus'] });
						setOpen(false);
						reset();
						toast.success(t("O'quv rejasi muvaffaqiyatli qo'shiladi"));
						const typedData = data as unknown as ISyllabusType;
						navigate(`/learning-hub/courses/syllabus-theme/${typedData.id}`);
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	};

	return {
		onSubmit,
		isPending: postMutation.isPending || patchMutation.isPending,
	};
};
