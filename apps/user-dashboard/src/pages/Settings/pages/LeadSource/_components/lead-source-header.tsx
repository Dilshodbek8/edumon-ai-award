import { PermissionAction, PermissionType } from '@esm-front/shared';
import { Button } from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import PermissionWrapper from '../../../../../components/permission-handler/permissionWrapper';
import type { leadSourceFormSchemaType } from '../_schema';

interface LeadSourceHeaderProps {
	total: number;
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
}
export const LeadSourceHeader: FC<LeadSourceHeaderProps> = ({
	total,
	setActions,
}) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<leadSourceFormSchemaType>();
	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Mijozlar manbalari ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('mijozlar manbasi')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.LEAD_SOURCE}
				>
					<Button
						aria-label={t("Yangi manba qo'shish")}
						onClick={() => {
							setActions({ isOpen: true, type: 'create' });
							reset({
								lead_section_id: undefined,
								name: '',
								show_lead_section: false,
							});
						}}
						className="w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
					>
						<PlusIcon className="h-5 w-5" />
						<span className="ml-1">{t("Yangi manba qo'shish")}</span>
					</Button>
				</PermissionWrapper>
			</div>
		</header>
	);
};
