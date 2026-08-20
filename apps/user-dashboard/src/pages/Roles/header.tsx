import { PermissionAction, PermissionType } from '@esm-front/shared';
import { Button, SearchInputComponent } from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PermissionWrapper from '../../components/permission-handler/permissionWrapper';

interface RolesHeaderProps {
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
	total: number;
}

export const RolesHeader: FC<RolesHeaderProps> = ({ total, setSearchTerm }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">{t("Rolelar ro'yhati")}</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('Rol')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<SearchInputComponent
					onChange={(event) => {
						const value = event.target.value;
						setSearchTerm(value);
					}}
					placeholder={t('Roleni qidirish')}
				/>
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.ROLE_AND_PERMISSION}
				>
					<Button
						aria-label={t('Yaratish')}
						onClick={() => {
							navigate('/roles-create');
						}}
						className="w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
					>
						<Plus className="h-5 w-5" />
						<span className="ml-1">{t('Yaratish')}</span>
					</Button>
				</PermissionWrapper>
			</div>
		</header>
	);
};
