import {
	handleApiError,
	type UpdateLeadSourceDto,
	useLeadSourceControllerCreateLeadSource,
	useLeadSourceControllerUpdateLeadSource,
} from '@esm-front/shared';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { LeadSourceType } from '@esm-front/shared/types';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { parseAsString, useQueryState } from 'nuqs';
import type { leadSourceFormSchemaType } from '../_schema';

interface Props {
	readonly close: SetPageActions;
	readonly singleLeadSource: LeadSourceType;
}

export function useLeadSourceFormSubmit({ close, singleLeadSource }: Props) {
	const { reset } = useFormContext<leadSourceFormSchemaType>();
	const [id, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();
	const { userData } = useUserStore();
	/** update lead source mutation method */
	const patchSingleLeadSourceApi = useLeadSourceControllerUpdateLeadSource();

	const createMutation = useLeadSourceControllerCreateLeadSource();

	// Helper function for payload update in case of editing an existing lead source
	const getUpdatePayload = (data: UpdateLeadSourceDto) => ({
		id: id!,
		data: {
			...data,
			standard_form: data.lead_section_id
				? {
						lead_section_id: data.lead_section_id,
						shareURL: singleLeadSource?.standard_form?.shareURL ?? null,
					}
				: null,
		},
	});

	// Helper function for invalidating queries and showing toasts
	const handleSuccess = (actionType: 'update' | 'create') => {
		reset({
			lead_section_id: '',
			name: '',
			show_lead_section: false,
		});
		close({ isOpen: false, type: actionType });
		queryClient.invalidateQueries({ queryKey: ['lead-source'] });
	};

	// Main submit function for handling both creation and update
	const onSubmit = (data: leadSourceFormSchemaType) => {
		const payload = {
			branch_id: userData?.active_branch_id as string,
			lead_section_id: data?.lead_section_id!,
			name: data?.name,
		};

		if (id) {
			patchSingleLeadSourceApi.mutate(getUpdatePayload(payload), {
				onSuccess: () => {
					toast.success(t('Muvaffaqiyatli yagilandi'));
					handleSuccess('update');
					setId(null);
				},
				onError: (err) => handleApiError(err),
			});
		} else {
			createMutation.mutate(
				{
					data: payload,
				},
				{
					onSuccess: () => {
						toast.success(t('Muvaffaqiyatli yaratildi'));
						handleSuccess('create');
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	};

	return {
		onSubmit,
		isPending: patchSingleLeadSourceApi?.isPending || createMutation?.isPending,
	};
}
