import { Button } from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, FC, ReactNode, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TTransactionTypeSchema } from '../schema';

interface Props {
	readonly total: number;
	readonly setActions: Dispatch<SetStateAction<PageActionsProps>>;
	readonly filterSlot?: ReactNode;
}

export const TransactionsHeader: FC<Props> = ({
	total,
	setActions,
	filterSlot,
}) => {
	const { userData } = useUserStore();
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

			<div className="flex w-full flex-wrap items-center gap-2 md:w-max md:flex-nowrap">
				{filterSlot}
				<Button
					onClick={() => {
						reset({
							name_uz: '',
							transaction_subject: undefined,
							transaction_category: undefined,
							branches: userData?.active_branch_id ? [userData.active_branch_id] : [],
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
