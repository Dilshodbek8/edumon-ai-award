import { Button } from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';
import type { AutoCoinFormSchemaType } from '../schema';

interface Props {
	readonly total: number;
	readonly setActions: Dispatch<SetStateAction<PageActionsProps>>;
}

export const AutoCoinHeader: FC<Props> = ({ total, setActions }) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<AutoCoinFormSchemaType>();
	const { userData } = useUserStore();

	function handleCreateAutoCoin() {
		setActions({ isOpen: true, type: 'create' });
		reset({
			auto_coin_type_id: undefined,
			branches: [userData?.active_branch_id],
			fixed_coin: undefined,
			max_coin: undefined,
			min_coin: undefined,
		});
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="responsive-mobile:mb-2 flex items-center gap-x-2 flex-wrap">
				<h1 className="font-medium md:text-xl text-lg">
					{t('Coin uchun cheklovlar')}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('cheklov')}` : `${t('Mavjud emas')}`}
				</span>
			</div>
			<div className="flex responsive-mobile:flex-col gap-3">
				<Button
					aria-label="Add auto-coin"
					className="w-full font-medium text-sm"
					onClick={handleCreateAutoCoin}
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Yangi cheklov qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
};
