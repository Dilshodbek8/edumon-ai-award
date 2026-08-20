import { PermissionAction, PermissionType } from '@esm-front/shared';
import { Button, SearchInputComponent } from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import PermissionWrapper from '../../../../../components/permission-handler/permissionWrapper';
import type { BranchFormSchemaType } from '../schema';

interface Props {
	total: number;
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export const BranchHeader: FC<Props> = ({ total, setOpen }) => {
	/** Translation function for localization */
	const { t } = useTranslation();
	const { reset } = useFormContext<BranchFormSchemaType>();

	function handleCreate() {
		reset({
			address: {
				city_id: undefined,
				district_id: undefined,
				country_id: undefined,
				street: '',
				house_number: '',
			},
			name: '',
		});
		setOpen(true);
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Filiallar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('filial')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="w-full sm:gap-y-3 md:flex md:w-max md:gap-x-2">
				<SearchInputComponent placeholder={t('Filialni qidirish')} />
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.BRANCH}
				>
					<Button
						aria-label={t("Yangi filial qo'shish")}
						onClick={handleCreate}
						className="my-2 w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:my-0 md:w-auto"
					>
						<Plus className="h-5 w-5" />
						<span className="ml-1">{t("Filial qo'shish")}</span>
					</Button>
				</PermissionWrapper>
			</div>
		</header>
	);
};
