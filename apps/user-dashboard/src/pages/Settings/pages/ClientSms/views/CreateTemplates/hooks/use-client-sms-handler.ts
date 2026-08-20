import {
	type ClientAutoSmsTemplatesType,
	type CreateSmsTemplatesDto,
	CreatorType,
	handleApiError,
	useSmsTemplatesControllerCreateSmsTemplates,
	useSmsTemplatesControllerUpdateSmsTemplates,
} from '@esm-front/shared';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { parseAsString, useQueryState } from 'nuqs';
import type { TemplatesFormSchemeType } from '../schema';

export function useClientSMSHandler() {
	const {
		mutateAsync: clientCreateTemplate,
		isPending: clientCreateTemplatePending,
	} = useSmsTemplatesControllerCreateSmsTemplates({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: ['client-sms-templates'] });
				toast.success(t('SMS shabloni yaratish muvaffaqiyatli'));
				navigate('/settings?current=auto-sms&inner=sms-templates');
			},
			onError: (err) => handleApiError(err),
		},
	});

	const {
		mutateAsync: clientUpdateTemplate,
		isPending: clientUpdateTemplatePending,
	} = useSmsTemplatesControllerUpdateSmsTemplates({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: ['client-sms-templates'] });
				toast.success(t('SMS shabloni yangilash muvaffaqiyatli'));
				navigate('/settings?current=auto-sms&inner=sms-templates');
			},
			onError: (err) => handleApiError(err),
		},
	});
	const navigate = useNavigate();
	const { t } = useTranslation();
	const [clientSMSTemplateIdentifier] = useQueryState('id', parseAsString);

	function onSubmit(data: TemplatesFormSchemeType) {
		const payload: CreateSmsTemplatesDto = {
			creator_type: CreatorType.CLIENT,
			full_text_for_provider_moderation: data?.full_text_for_provider_moderation!,
			sms_template_type: data?.sms_template_type,
			template_text: data.template_text,
			placeholders: data?.placeholders,
			branches: data?.branches,
			type: undefined as unknown as ClientAutoSmsTemplatesType,
			send_to_sms_provider: data?.send_to_sms_provider,
		};
		if (clientSMSTemplateIdentifier)
			clientUpdateTemplate({
				data: payload,
				id: clientSMSTemplateIdentifier,
			});
		else clientCreateTemplate({ data: payload });
	}

	const isSubmitting =
		clientCreateTemplatePending || clientUpdateTemplatePending;

	return {
		onSubmit,
		isSubmitting,
	};
}
