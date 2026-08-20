import { PermissionAction, PermissionType } from '@esm-front/shared';
import { Button, SearchInputComponent } from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import PermissionWrapper from '../../../../components/permission-handler/permissionWrapper';
interface CourseHeaderProps {
	readonly total: number;
	readonly setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}
export const CourseHeader: FC<CourseHeaderProps> = ({
	total,
	setSearchTerm,
	setOpen,
}) => {
	const { t } = useTranslation();
	const { reset } = useFormContext();

	const handleOpen = () => {
		setOpen(true);
		reset();
	};

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex items-center gap-2 flex-wrap">
				<h1 className="font-medium md:text-xl text-lg">{t("Kurslar ro'yhati")}</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('kurslar')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<SearchInputComponent
					onChange={(event) => {
						setSearchTerm(event.target.value);
					}}
					placeholder={t('Kurslarni izlash')}
				/>
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.COURSE}
				>
					<Button
						aria-label={t("Kurs qo'shish")}
						onClick={handleOpen}
						size="default"
						className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
					>
						<Plus className="h-5 w-5" />
						<span className="ml-1">{t("Kurs qo'shish")}</span>
					</Button>
				</PermissionWrapper>
			</div>
		</header>
	);
};
