import { Button, SearchInputComponent } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

import { PlusIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';

import { useFormContext } from 'react-hook-form';

import {
	type OrganizationFormSchemaType,
	organizationResetDefaultValues,
} from '../schema';

interface OrganizationHeaderProps {
	total: number;
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function OrganizationHeader(props: OrganizationHeaderProps) {
	const { total, setOpen, setSearchTerm } = props;
	const { t } = useTranslation();

	const { reset } = useFormContext<OrganizationFormSchemaType>();

	function handleOpenDrawer() {
		setOpen(true);
		const defaultValues = organizationResetDefaultValues();
		reset(defaultValues);
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Tashkilotlar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('tashkilotlar')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<SearchInputComponent
					onChange={(event) => {
						const value = event.target.value;
						setSearchTerm(value);
					}}
					placeholder={t('Tashkilotni izlash...')}
				/>

				<Button
					aria-label={t("Yangi tashkilot qo'shish")}
					onClick={handleOpenDrawer}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t('Yangi tashkilot qo’shish')}</span>
				</Button>
			</div>
		</header>
	);
}
