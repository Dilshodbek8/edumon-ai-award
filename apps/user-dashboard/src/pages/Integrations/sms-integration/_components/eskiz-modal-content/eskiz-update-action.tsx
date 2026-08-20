import {
	handleApiError,
	PermissionAction,
	PermissionType,
	SMSProviders,
	useSmsIntegrationControllerUpdateSmsIntegration,
} from '@esm-front/shared';
import { Button, FormInput, FormPasswordField } from '@esm-front/shared-ui';
import type { SmsIntegration } from '@esm-front/shared/types';
import { type FC, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import PermissionWrapper from '../../../../../components/permission-handler/permissionWrapper';
import { queryClient } from '../../../../../main';
import useUserStore from '../../../../../store/useUserDataStore';
import type { integrationsSchemaType } from '../../schema';

interface IntegrationUpdateProps {
	values: SmsIntegration;
}

export const IntegrationUpdate: FC<IntegrationUpdateProps> = ({ values }) => {
	const { t } = useTranslation();

	const { userData } = useUserStore();

	const form = useFormContext<integrationsSchemaType>();

	const {
		control,
		handleSubmit,
		reset,
		formState: { isDirty, isValid },
	} = form;

	const updateMutation = useSmsIntegrationControllerUpdateSmsIntegration({
		mutation: {
			onSuccess: () => {
				toast.success(t('Sms integration updated'));
				queryClient.invalidateQueries({
					queryKey: ['sms/integration'],
				});
				reset();
			},
			onError: (res) => handleApiError(res),
		},
	});

	useEffect(() => {
		if (!values) return;
		reset({
			email: values?.email,
			password: values?.password,
		});
	}, [values]);

	function onSubmit(data: integrationsSchemaType) {
		const payload = {
			provider: SMSProviders.ESKIZ,
			email: data?.email,
			password: data?.password,
			organization_id: userData?.active_org_id as string,
		};

		updateMutation.mutate({ id: values?.id!, data: payload });
	}

	return (
		<form
			autoComplete="off"
			onReset={() => reset()}
			className="flex flex-col gap-4"
			onSubmit={handleSubmit(onSubmit)}
		>
			<div className="flex flex-col gap-4">
				<FormInput
					control={control}
					isRequired={true}
					name="email"
					autoComplete="off"
					label="Email"
				/>
				<FormPasswordField
					isRequired={true}
					name="password"
					autoComplete="off"
					label={t('Parol')}
				/>
			</div>
			<div className="flex justify-end gap-2">
				<PermissionWrapper
					action={PermissionAction.UPDATE}
					type={PermissionType.INTEGRATIONS}
				>
					<Button
						type="submit"
						disabled={!isDirty || !isValid}
						loading={updateMutation.isPending}
					>
						{t('Saqlash')}
					</Button>
				</PermissionWrapper>
			</div>
		</form>
	);
};
