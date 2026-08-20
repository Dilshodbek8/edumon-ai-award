import { parseAsString, useQueryState } from 'nuqs';
import {
	type ClientAutoSmsTemplatesType,
	type CreateSmsTemplatesDto,
	handleApiError,
	type SmsTemplatePlaceholders,
	useSmsTemplatesControllerCreateSmsTemplates,
	useSmsTemplatesControllerGetSingleSmsTemplate,
	useSmsTemplatesControllerUpdateSmsTemplates,
} from '@esm-front/shared';
import { TransactionTypesCreator } from '@esm-front/shared/enum';
import type { TemplatesType } from '@esm-front/shared/types';
import { useEffect } from 'react';
import type { UseFormReset } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';
import type { TemplatesFormSchemeType } from '../schema';

interface Props {
	readonly reset: UseFormReset<TemplatesFormSchemeType>;
}

const queryKey = ['sms/templates'];

export function useCreateTemplate({ reset }: Props) {
	const { mutate: createSMSTemplate, isPending: isCreating } =
		useSmsTemplatesControllerCreateSmsTemplates({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: queryKey });
					toast.success(successMessage);
					navigate('/settings?tab=sms-templates');
				},
				onError: (err) => handleApiError(err),
			},
		});

	const { mutate: patchSMSTemplate, isPending: isUpdating } =
		useSmsTemplatesControllerUpdateSmsTemplates({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: queryKey });
					toast.success(successMessage);
					navigate('/settings?tab=sms-templates');
				},
				onError: (err) => handleApiError(err),
			},
		});

	const navigate = useNavigate();
	const { t } = useTranslation();
	const [id] = useQueryState('id', parseAsString);

	const isEdit = id;

	const { data, isLoading } =
		useSmsTemplatesControllerGetSingleSmsTemplate<TemplatesType>(isEdit!, {
			query: {
				enabled: !!isEdit,
				queryKey: [queryKey, { isEdit }],
			},
		});

	useEffect(() => {
		if (isEdit) {
			reset({
				sms_template_type: data?.sms_template_type,
				template_text: data?.template_text,
				full_text_for_provider_moderation: data?.full_text_for_provider_moderation,
				type: data?.type as ClientAutoSmsTemplatesType,
				placeholders: data?.placeholders?.map(
					(el) => el,
				) as SmsTemplatePlaceholders[],
			});
		}
	}, [isEdit, data]);

	const successMessage = isEdit
		? t('Muvaffaqiyatli yangilandi')
		: t('Muvaffaqiyatli yaratildi');

	function onSubmit(data: TemplatesFormSchemeType) {
		const payload: CreateSmsTemplatesDto = {
			creator_type: TransactionTypesCreator.ADMINISTRATION,
			full_text_for_provider_moderation:
				data?.full_text_for_provider_moderation as string,
			sms_template_type: data?.sms_template_type,
			template_text: data.template_text,
			placeholders: data?.placeholders,
			type: data?.type as ClientAutoSmsTemplatesType,
			send_to_sms_provider: false,
		};
		if (isEdit) {
			patchSMSTemplate({
				data: payload,
				id: isEdit,
			});
		} else {
			createSMSTemplate({ data: payload });
		}
	}

	const isSubmitting = isUpdating || isCreating;

	return {
		onSubmit,
		isSubmitting,
		isLoading,
	};
}
