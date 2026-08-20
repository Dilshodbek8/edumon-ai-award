import {
	handleApiError,
	PermissionAction,
	PermissionType,
	SMSProviders,
	useSmsIntegrationControllerCreateSmsIntegration,
} from '@esm-front/shared';
import { Button, FormInput, FormPasswordField } from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PermissionWrapper from '../../../../../components/permission-handler/permissionWrapper';
import { queryClient } from '../../../../../main';
import useUserStore from '../../../../../store/useUserDataStore';
import type { integrationsSchemaType } from '../../schema';

export const IntegrationCreateAction = () => {
	const { t } = useTranslation();

	const { userData } = useUserStore();

	const form = useFormContext<integrationsSchemaType>();

	const navigate = useNavigate();

	const createMutation = useSmsIntegrationControllerCreateSmsIntegration();

	const {
		control,
		handleSubmit,
		formState: { isDirty, isValid },
		reset,
	} = form;

	function onSubmit(data: integrationsSchemaType) {
		const payload = {
			provider: SMSProviders.ESKIZ,
			email: data?.email,
			password: data?.password,
			organization_id: userData?.active_org_id as string,
		};

		createMutation.mutate(
			{ data: payload },
			{
				onSuccess: () => {
					toast.success(t('Sms integration added'));
					queryClient.invalidateQueries({
						queryKey: ['sms/integration'],
					});
					reset();
					navigate('/integrations?active_integration_action=view');
				},
				onError: (err) => handleApiError(err),
			},
		);
	}
	return (
		<form
			autoComplete="off"
			autoCorrect="off"
			autoSave="off"
			className="flex flex-col gap-4 "
			onSubmit={handleSubmit(onSubmit)}
		>
			<FormInput
				control={control}
				name="email"
				autoComplete="email"
				label={t('Email')}
				type="email"
				id="email"
				placeholder={t('Emailni kiriting')}
				isRequired={true}
			/>

			<FormPasswordField
				name="password"
				label={t('Parol')}
				autoComplete="new-password"
				isRequired={true}
				placeholder={t('Parolni kiriting')}
			/>
			<div className="flex justify-end gap-2">
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.INTEGRATIONS}
				>
					<Button
						type="submit"
						disabled={!isDirty || !isValid}
						loading={createMutation.isPending}
					>
						{t('Saqlash')}
					</Button>
				</PermissionWrapper>
			</div>
		</form>
	);
};
