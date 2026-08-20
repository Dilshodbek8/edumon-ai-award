import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useSmsIntegrationControllerDeleteSmsIntegration,
} from '@esm-front/shared';
import { Button, Input, PasswordInput, useConfirm } from '@esm-front/shared-ui';
import type { SmsIntegration } from '@esm-front/shared/types';
import { LockIcon, MailIcon, Trash2Icon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PermissionWrapper from '../../../../../components/permission-handler/permissionWrapper';
import { queryClient } from '../../../../../main';

interface Props {
	readonly data: SmsIntegration;
}

const EskizModalViewAction: FC<Props> = ({ data }) => {
	const confirm = useConfirm();

	const { t } = useTranslation();
	const navigate = useNavigate();

	const deleteMutation = useSmsIntegrationControllerDeleteSmsIntegration({
		mutation: {
			onSuccess: () => {
				toast.success(t('Sms integration deleted'));
				navigate('/integrations?active_integration_action=create');
				queryClient.invalidateQueries({
					queryKey: ['sms/integration'],
				});
			},
			onError: (err) => handleApiError(err),
		},
	});

	const handleDelete = (id: string) => {
		if (id) {
			confirm({
				title: t('Haqiqatdan oʻchirishni xoxlaysizmi?'),
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
				body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			}).then(() => {
				deleteMutation.mutate({ id });
			});
		}
	};

	return (
		<div className="flex items-center justify-between space-y-2 flex-wrap">
			<ul className="mt-2 flex gap-2 flex-wrap">
				<Input
					name="email"
					startIcon={<MailIcon className="h-4 w-4 ml-1" />}
					className="w-full md:min-w-72 pl-8"
					value={data?.email}
					readOnly
				/>
				<PasswordInput
					className="w-full md:min-w-72 pl-8"
					name="password"
					startIcon={<LockIcon className="h-4 w-4 ml-1" />}
					value={data?.password}
					readOnly
				/>
			</ul>
			<PermissionWrapper
				action={PermissionAction.DELETE}
				type={PermissionType.INTEGRATIONS}
			>
				<Button
					onClick={() => handleDelete(data?.id)}
					variant="destructive"
					type="button"
					size="md"
					disabled={deleteMutation.isPending}
				>
					<Trash2Icon className="h-4 w-4 mr-1" />
					{t("Integratsiyasini o'chirish")}
				</Button>
			</PermissionWrapper>
		</div>
	);
};

export default EskizModalViewAction;
