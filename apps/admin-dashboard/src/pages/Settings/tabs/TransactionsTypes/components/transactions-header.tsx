import { Button } from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TTransactionTypeSchema } from '../schema';

interface Props {
	readonly total: number;
	readonly setActions: Dispatch<SetStateAction<PageActionsProps>>;
}

export const TransactionsHeader: FC<Props> = ({ total, setActions }) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<TTransactionTypeSchema>();
	return (
		<header className="my-2 flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Tranzaktsiya turi ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('tur')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="w-full sm:gap-y-3 md:flex md:w-max md:gap-x-2">
				<Button
					onClick={() => {
						reset({
							name_uz: '',
							name_ru: '',
							name_en: '',
							transaction_subject: undefined,
							transaction_category: undefined,
						});
						setActions({ isOpen: true, type: 'create' });
					}}
					className="w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Tranzaktsiya turi qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
};
