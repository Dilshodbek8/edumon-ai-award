import { Button } from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { BookingSpecialDaysType } from '../_schema';

interface BookingSpecialDaysHeaderProps {
	total: number;
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export const BookingSpecialDaysHeader: React.FC<
	BookingSpecialDaysHeaderProps
> = ({ total, setOpen }) => {
	const { reset } = useFormContext<BookingSpecialDaysType>();
	const { t } = useTranslation();
	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Dam olish kunlari ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('dam olish kuni')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					onClick={() => {
						setOpen(true);
						reset({
							date: {
								from: undefined,
								to: undefined,
							},
							is_working: undefined,
						});
					}}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<Plus className="h-5 w-5" />
					<span className="ml-1">{t('Yangi dam olish kuni qo’shish')}</span>
				</Button>
			</div>
		</header>
	);
};
