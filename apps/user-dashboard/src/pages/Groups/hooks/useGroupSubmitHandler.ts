import {
	handleApiError,
	useGroupControllerCreate,
	useGroupControllerUpdate,
} from '@esm-front/shared';
import { GroupOfStudentEnum, type WeekDaysEnum } from '@esm-front/shared/enum';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '../../../store/useUserDataStore';
import type { GroupFormSchemaType } from '../schema';
import { resetGroupSalaryType } from '../utils/create-group-salary-payload';

export function useGroupSubmitHandler() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const [id, setId] = useQueryState('id', parseAsString);
	const navigate = useNavigate();

	const { mutate: patchSingle, isPending: isPendingUpdate } =
		useGroupControllerUpdate();
	const { mutate: createMutation, isPending: isPendingCreate } =
		useGroupControllerCreate();

	function onSubmit(data: GroupFormSchemaType) {
		const { days, ...submissionData } = {
			...data,
			branch_id: userData?.active_branch_id,
			started_at: data.started_at?.toISOString(),
			completed_at: data.completed_at?.toISOString(),
			payment_type_id: +data.payment_type_id,
			syllabus_id: data.syllabus_id!,
			class_days:
				data.class_days?.map((day) => ({
					day: day.day as WeekDaysEnum,
					start_time: day.start_time!,
					end_time: day.end_time!,
				})) || [],
		};

		const isPending = data.status === GroupOfStudentEnum.PENDING;
		const salaryPayload = {
			...resetGroupSalaryType(data.salary_type!, data),
			custom_salary_calculation_type: data.salary_type || null,
			custom_hourly_calculation_method:
				data.salary_type === 'HOURLY_RATE'
					? data.hourly_calculation_method || null
					: null,
		};

		const sentData = isPending
			? {
					...submissionData,
					...salaryPayload,
					started_at: undefined,
					completed_at: undefined,
				}
			: {
					...submissionData,
					...salaryPayload,
				};
		sentData.salary_type = undefined;
		sentData.payment_method_type = undefined;
		sentData.hourly_calculation_method = undefined;

		if (id) {
			patchSingle(
				{
					id: id,
					// @ts-expect-error
					data: {
						...sentData,
						number_of_lessons_in_group: data.number_of_lessons_in_group!,
						// GroupUpdate DTO created_by field is missing
						created_by: userData?.worker_id!,
					},
				},
				{
					onSuccess: () => {
						toast.success(t('Muvaffaqiyatli yagilandi'));
						navigate('/groups');
						setId(null);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation(
				{
					data: {
						...sentData,
						number_of_lessons_in_group: data.number_of_lessons_in_group!,
						created_by: userData?.worker_id!,
					} as any,
				},
				{
					onSuccess: () => {
						toast.success(t('Successfully created'));
						navigate('/groups');
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	const isPending = isPendingUpdate || isPendingCreate;

	return {
		onSubmit,
		isPending,
	};
}
