import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useAuthControllerUpdateUserInfo,
} from '@esm-front/shared';
import { ReactSelect } from '@esm-front/shared-ui';
import { UserInfoEnum } from '@esm-front/shared/enum';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../store/useUserDataStore';

const BranchSelect: FC = () => {
	const { userData, userUpdate } = useUserStore();
	const { t } = useTranslation();
	const updateMutation = useAuthControllerUpdateUserInfo();

	const handleUpdateUser = (id: string) => {
		if (id) {
			updateMutation.mutate(
				{
					id: userData?.id!,
					data: {
						active_branch_id: id,
						active_org_id: userData?.active_org_id!,
						user_type: UserInfoEnum.USER,
					},
				},
				{
					onSuccess: () => userUpdate({ active_branch_id: id }),
					onError: (err) => handleApiError(err),
				},
			);
		}
	};

	const options = useCreateSelectOptions(userData?.branches, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<div className="w-full min-w-56 max-w-xs md:max-w-sm">
			<ReactSelect
				isSearchable={true}
				placeholder={t('Filialni tanlang')}
				value={userData?.active_branch_id}
				onChange={(e) => handleUpdateUser(e?.toString() as string)}
				options={options}
			/>
		</div>
	);
};

export default BranchSelect;
