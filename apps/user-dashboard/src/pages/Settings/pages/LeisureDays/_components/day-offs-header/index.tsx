import { PermissionAction, PermissionType } from '@esm-front/shared';
import { Button, CredenzaTrigger } from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PermissionWrapper from '../../../../../../components/permission-handler/permissionWrapper';

interface Props {
	total: number;
}

export const DayOffsHeader = ({ total }: Props) => {
	const { t } = useTranslation();

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex lg:items-center gap-2 flex-col lg:flex-row">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Dam olish kunlari ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('dam olish kunlari')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.HOLIDAY}
				>
					<CredenzaTrigger asChild>
						<Button className="w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto">
							<Plus className="h-5 w-5" />
							<span className="ml-1">{t('Dam olish yaratish')}</span>
						</Button>
					</CredenzaTrigger>
				</PermissionWrapper>
			</div>
		</header>
	);
};
