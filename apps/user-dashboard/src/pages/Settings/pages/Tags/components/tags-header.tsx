import { PermissionAction, PermissionType } from '@esm-front/shared';
import { Button } from '@esm-front/shared-ui';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import PermissionWrapper from '../../../../../components/permission-handler/permissionWrapper';
import type { TagsFormSchemaType } from '../schema';
interface TagsHeaderProps {
	total: number;
	setOpen: Dispatch<SetStateAction<boolean>>;
}
export const TagsHeader: FC<TagsHeaderProps> = ({ total, setOpen }) => {
	const { t } = useTranslation();

	const { reset } = useFormContext<TagsFormSchemaType>();

	function handleOpen() {
		setOpen(true);
		reset({
			color: '',
			tagName: '',
			type: undefined,
		});
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">{t("Taglar ro'yhati")}</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('tag')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.TAGS}
				>
					<Button
						onClick={handleOpen}
						className="w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
					>
						<PlusIcon className="h-5 w-5" />
						<span className="ml-1">{t("Yangi tag qo'shish")}</span>
					</Button>
				</PermissionWrapper>
			</div>
		</header>
	);
};
