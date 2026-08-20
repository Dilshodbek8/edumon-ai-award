import {
	useAdministrationSettingControllerCreate,
	useAdministrationSettingControllerUpdate,
} from '@esm-front/shared';
import type { SetPageActions } from '@esm-front/shared/interface';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { TAdministrationSchema } from '../schema';
import { useSettingsStore } from '../store/use-settings-store';

interface Props {
	setActions: SetPageActions;
}

export function useSubmitAdminSettings({ setActions }: Props) {
	const { mutate: createMutation, isPending } =
		useAdministrationSettingControllerCreate();
	const { mutate: updateMutation, isPending: isUpdatePending } =
		useAdministrationSettingControllerUpdate();
	const { settings } = useSettingsStore();
	const { t } = useTranslation();
	const { id } = settings || {};

	const onSubmit = (values: TAdministrationSchema) => {
		const payload = {
			booking_moderators: values?.booking_moderators,
			working_days: values?.working_days,
			work_start_time: values?.work_start_time,
			work_end_time: values?.work_end_time,
		};

		if (id) {
			updateMutation(
				{ id, data: payload },
				{
					onSuccess: () => {
						setActions({ isOpen: false, type: 'create' });
						queryClient.invalidateQueries({
							queryKey: ['administration-settings'],
						});
						toast.success(t('Muvaffaqiyatli yagilandi'));
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(err?.response?.data?.message?.toString());
						}
					},
				},
			);
		} else {
			createMutation(
				{ data: payload },
				{
					onSuccess: () => {
						setActions({ isOpen: false, type: 'create' });
						queryClient.invalidateQueries({
							queryKey: ['administration-settings'],
						});
						toast.success(t('Successfully created'));
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(err?.response?.data?.message?.toString());
						}
					},
				},
			);
		}
	};

	return {
		onSubmit,
		isPending: isPending || isUpdatePending,
	};
}
