import { Scope } from '@esm-front/shared';
import { Button, ReactSelect } from '@esm-front/shared-ui';
import { scopeOptions } from '@esm-front/shared/variables';
import { GripVertical, PlusIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import type { PermissionGroupSchema } from '../schema';

interface PsHeaderProps {
	total: number;
	setChangeOrderSetter: Dispatch<SetStateAction<boolean>>;
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function PsHeader(props: PsHeaderProps) {
	const { total, setOpen, setChangeOrderSetter } = props;
	const { t } = useTranslation();
	const { reset } = useFormContext<PermissionGroupSchema>();

	const [scope, setScope] = useQueryState('ps_scope', parseAsString);

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Ruxsatlar bo'limi ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t("ruxsatlar bo'limi")}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<ReactSelect
					value={scope || Scope.OUTER}
					onChange={(value) => {
						setScope(value as string);
					}}
					placeholder={t('Qamrovini tanlang')}
					isSearchable={false}
					options={scopeOptions(t)}
					className="w-full md:w-48"
				/>
				<Button
					aria-label={t("Ruxsatlar bo'limi tartiblash")}
					onClick={() => {
						setChangeOrderSetter(true);
					}}
					variant="outline"
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<GripVertical className="h-5 w-5" />
					<span className="ml-1">{t('Tartiblash')}</span>
				</Button>
				<Button
					onClick={() => {
						setOpen(true);
						reset({
							name_en: undefined,
							name_ru: undefined,
							name_uz: undefined,
							scope: undefined,
						});
					}}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Yangi bo'lim qo’shish")}</span>
				</Button>
			</div>
		</header>
	);
}
