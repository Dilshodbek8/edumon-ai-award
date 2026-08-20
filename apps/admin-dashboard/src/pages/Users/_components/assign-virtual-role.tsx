import {
	Scope,
	useAdministrationControllerAssignVirtualRoleToUser,
	useVirtualRoleControllerFindAll,
} from '@esm-front/shared';
import type { AdminUsersType } from '@esm-front/shared/types';
import {
	Button,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';

interface VirtualRoleOption {
	id: string;
	name: string;
	scope: 'INNER' | 'OUTER';
}

type Props = {
	user: AdminUsersType;
};

export function AssignVirtualRole({ user }: Props) {
	const { t } = useTranslation();
	const [selected, setSelected] = useState<string>('');

	useEffect(() => {
		setSelected(user?.virtual_role_id ?? '');
	}, [user?.virtual_role_id]);

	const { data: roles, isLoading: rolesLoading } =
		useVirtualRoleControllerFindAll<VirtualRoleOption[]>({
			scope: Scope.INNER,
		});

	const { mutateAsync, isPending } =
		useAdministrationControllerAssignVirtualRoleToUser({
			mutation: {
				onSuccess: () => {
					toast.success(t('Rol foydalanuvchiga biriktirildi'));
					queryClient.invalidateQueries({
						queryKey: ['/administration/users', user.id],
					});
				},
				onError: (err) => {
					if (err instanceof AxiosError) {
						toast.error(t(err.response?.data?.message?.toString() ?? 'Xatolik'));
					}
				},
			},
		});

	const innerRoles = roles?.filter((r) => r.scope === Scope.INNER) ?? [];
	const dirty = selected !== '' && selected !== (user?.virtual_role_id ?? '');

	const handleSave = () => {
		if (!selected) return;
		mutateAsync({
			id: user.id,
			data: { virtual_role_id: selected },
		});
	};

	return (
		<div className="flex flex-wrap items-center gap-3">
			<Select value={selected} onValueChange={setSelected} disabled={rolesLoading}>
				<SelectTrigger className="w-64">
					<SelectValue placeholder={t('Rol tanlang')} />
				</SelectTrigger>
				<SelectContent>
					{innerRoles.map((role) => (
						<SelectItem key={role.id} value={role.id}>
							{role.name}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
			<Button
				type="button"
				size="sm"
				disabled={!dirty}
				loading={isPending}
				onClick={handleSave}
			>
				{t('Saqlash')}
			</Button>
		</div>
	);
}
