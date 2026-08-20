import { Button, SearchInputComponent } from '@esm-front/shared-ui';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
	setOpen: Dispatch<SetStateAction<boolean>>;
	total: number;
}

export const ModeratorsHeader: FC<Props> = ({
	setSearchTerm,
	total,
	setOpen,
}) => {
	const { t } = useTranslation();

	return (
		<div className="flex w-full flex-col gap-4">
			<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4">
				<div className="flex items-center gap-4">
					<h1 className="whitespace-nowrap font-medium text-xl">
						{t("Nazoratchilar ro'yhati")}
					</h1>
					<span
						className="inline-flex items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary text-sm"
						aria-live="polite"
					>
						{total ? `${total} ${t('nazoratchilar')}` : `${t('Mavjud emas')}`}
					</span>
				</div>

				<div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
					<SearchInputComponent
						placeholder={t('Nazoratchilarni qidirish')}
						className="w-full text-base sm:w-72"
						onChange={(e) => setSearchTerm(e.target.value)}
					/>
					<Button onClick={() => setOpen(true)} className="w-full sm:w-auto">
						{t("Yangi qo'shish")}
					</Button>
				</div>
			</header>
		</div>
	);
};
