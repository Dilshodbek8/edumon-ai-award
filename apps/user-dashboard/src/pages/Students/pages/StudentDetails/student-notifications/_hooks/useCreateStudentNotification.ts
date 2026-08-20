import { parseAsString, useQueryState } from 'nuqs';
import {
	type CreateStudentNotificationsDto,
	handleApiError,
	useStudentNotificationsControllerCreateStudentNotifications,
	useStudentNotificationsControllerUpdateStudentNotifications,
} from '@esm-front/shared';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { StudentNotificationsFormSchemaType } from '../_schema';

interface Props {
	close: Dispatch<SetStateAction<PageActionsProps>>;
}

export function useCreateStudentNotificationHandler({ close }: Props) {
	const { userData } = useUserStore();
	const { id } = useParams<{ id: string }>() as { id: string };
	const { t } = useTranslation();
	const { invalidateQueries } = queryClient;
	const { mutateAsync: updateMutation, isPending: updateLoading } =
		useStudentNotificationsControllerUpdateStudentNotifications({
			mutation: {
				onSuccess: () => {
					toast.success(t('Muvaffaqiyatli yangilandi'));
					close({
						isOpen: false,
						type: 'update',
					});
					invalidateQueries({
						queryKey: ['std-notify'],
					});
					setNotifId(null);
					reset();
				},
				onError: (err) => handleApiError(err),
			},
		});
	const { mutateAsync: createMutation, isPending: createLoading } =
		useStudentNotificationsControllerCreateStudentNotifications({
			mutation: {
				onSuccess: () => {
					toast.success(t("Muvaffaqiyatli qo'shildi"));

					close({
						isOpen: false,
						type: 'create',
					});

					invalidateQueries({
						queryKey: ['std-notify'],
					});
					reset();
				},
				onError: (err) => handleApiError(err),
			},
		});

	const [notifId, setNotifId] = useQueryState('id', parseAsString);
	const { reset } = useFormContext<StudentNotificationsFormSchemaType>();

	const handleOnSubmit = (values: StudentNotificationsFormSchemaType) => {
		const payload: CreateStudentNotificationsDto = {
			branch_id: userData?.active_branch_id as string,
			description: values?.description,
			student_id: id as string,
			group_id: undefined as unknown as string,
			created_by: userData?.worker_id as string,
		};
		if (notifId) {
			updateMutation({
				data: payload,
				id: notifId!,
			});
		} else {
			createMutation({ data: payload });
		}
	};

	const isLoading = createLoading || updateLoading;

	return {
		handleOnSubmit,
		isLoading,
	};
}
