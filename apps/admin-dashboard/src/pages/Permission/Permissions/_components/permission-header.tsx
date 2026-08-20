import { Button, SearchInputComponent } from '@esm-front/shared-ui';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
	type PermissionSchema,
	resetToDefaultPermissionSchema,
} from '../schema';

interface PermissionHeaderProps {
	total: number;
	setOpen: Dispatch<SetStateAction<boolean>>;
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
}

export default function PermissionHeader({
	setOpen,
	total,
	setSearchTerm,
}: PermissionHeaderProps) {
	const resetObj = resetToDefaultPermissionSchema();
	const { reset } = useFormContext<PermissionSchema>();
	const { t } = useTranslation();

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Ruxsatlar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('ruxsatlar')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<SearchInputComponent
					placeholder={t('Qidirish')}
					onChange={(event) => setSearchTerm(event.target.value)}
				/>
				<Button
					onClick={() => {
						reset(resetObj);
						setOpen(true);
					}}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Yangi ruxsat qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
}
