import {
	type CreateStudentGroupDto,
	handleApiError,
	type StudentStatusInGroup,
	useStudentAndGroupControllerAddStudentToGroup,
	useStudentAndGroupControllerAddStudentsToGroup,
} from '@esm-front/shared';
import type { SetPageActions } from '@esm-front/shared/interface';
import { queryClient } from '../../../../../../../main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { bulkFormSchemaType, formSchemaType } from '../_schema';

interface Props {
	readonly close: SetPageActions;
}

export function useSubmitGroupOfStudents({ close }: Props) {
	const { id } = useParams<{ id: string }>();
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { reset } = useFormContext<formSchemaType>();
	const postStudentGroup = useStudentAndGroupControllerAddStudentToGroup();

	function onSubmit(data: formSchemaType) {
		if (!id || !userData?.worker_id) {
			toast.error(t("Foydalanuvchi ma'lumotlari topilmadi"));
			return;
		}
		const payload: CreateStudentGroupDto = {
			group_id: id,
			started_date: data?.started_date?.toISOString() as string,
			created_by: userData.worker_id,
			status_in_group: data?.status_in_group as StudentStatusInGroup,
			student_id: data?.student_id,
			updated_by: userData.worker_id,
		};

		postStudentGroup.mutate(
			{ data: payload },
			{
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ['/student-group/students'] });
					queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
					toast.success(t("Talaba muvaffaqiyatli qo'shildi"));
					close({ isOpen: false, type: 'create' });
					reset();
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	return { onSubmit, isPending: postStudentGroup.isPending };
}

export function useSubmitBulkGroupOfStudents({ close }: Props) {
	const { id } = useParams<{ id: string }>();
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { reset } = useFormContext<bulkFormSchemaType>();
	const postBulkStudentGroup = useStudentAndGroupControllerAddStudentsToGroup();

	function onSubmit(data: bulkFormSchemaType) {
		if (!id || !userData?.worker_id) {
			toast.error(t("Foydalanuvchi ma'lumotlari topilmadi"));
			return;
		}
		const payloads = data.students.map((student) => {
			const payload: CreateStudentGroupDto = {
				group_id: id,
				started_date: student.started_date?.toISOString() as string,
				created_by: userData.worker_id,
				status_in_group: student.status_in_group as StudentStatusInGroup,
				student_id: student.student_id,
				updated_by: userData.worker_id,
			};
			return payload;
		});

		postBulkStudentGroup.mutate(
			{ data: payloads },
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['/student-group/students'],
					});
					queryClient.invalidateQueries({
						queryKey: ['attendance-info'],
					});
					toast.success(t("Talabalar muvaffaqiyatli qo'shildi"));
					close({ isOpen: false, type: 'create' });
					reset();
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	return { onSubmit, isPending: postBulkStudentGroup.isPending };
}
