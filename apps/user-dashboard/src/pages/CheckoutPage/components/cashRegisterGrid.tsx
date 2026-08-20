import { useDeviceWidth } from '@esm-front/shared/hooks';
import { Button } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { CashType } from '@esm-front/shared/types';
import { PlusIcon } from 'lucide-react';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { checkoutFormSchemaType } from '../schema';
import { CheckOutCard } from './checkout-card';

interface CashRegisterGridProps {
	setActions: SetPageActions;
	cashRegisterResult: CashType[] | undefined;
}

export const CashRegisterGrid: FC<CashRegisterGridProps> = ({
	setActions,
	cashRegisterResult,
}) => (
	<div className="relative">
		<div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-[radial-gradient(70%_60%_at_50%_0%,hsl(var(--primary)/0.08),transparent_70%)]" />
		<div className="flex items-stretch gap-3 responsive-mobile:flex-col">
			<div className="no-scrollbar flex flex-nowrap gap-3 overflow-x-auto overflow-y-hidden pb-1 responsive-mobile:max-w-full responsive-mobile:overflow-x-auto">
				{cashRegisterResult?.map((cash) => (
					<div key={cash.id} className="h-full">
						<CheckOutCard cashRegisterResult={cash} setActions={setActions} />
					</div>
				))}
			</div>
			<div className="w-max shrink-0">
				<CashRegisterCreateBtn setActions={setActions} />
			</div>
		</div>
	</div>
);

interface CashRegisterCreateBtnProps {
	setActions: SetPageActions;
}

function CashRegisterCreateBtn(props: CashRegisterCreateBtnProps) {
	const { t } = useTranslation();
	const { isMobile } = useDeviceWidth();
	const { reset } = useFormContext<checkoutFormSchemaType>();

	if (!isMobile) {
		return (
			<button
				type="button"
				onClick={() => {
					reset({
						initialPrice: undefined,
						name: undefined,
						transfer_to_main: false,
					});
					props.setActions({ isOpen: true, type: 'create' });
				}}
				className="group relative flex h-full min-h-[9rem] w-44 flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border border-dashed border-primary/30 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 text-primary transition-all hover:border-primary/60 hover:bg-primary/10 dark:border-primary/30 dark:bg-primary/5"
			>
				<span
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,hsl(var(--primary)/0.18),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
				/>
				<span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-white shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-90 dark:bg-slate-950">
					<span className="absolute inset-0 animate-ping rounded-full border border-primary/40 opacity-0 group-hover:opacity-100" />
					<PlusIcon className="h-4 w-4" />
				</span>
				<span className="relative text-sm font-medium tracking-tight">
					{t("Kassa qo'shish")}
				</span>
				<span className="relative text-[10px] uppercase tracking-[0.18em] text-primary/60">
					{t('Yangi')}
				</span>
			</button>
		);
	}
	return (
		<Button
			onClick={() => {
				props.setActions({ isOpen: true, type: 'create' });
			}}
			variant="outline"
			icon={<PlusIcon className="h-5 w-5" />}
		>
			<span className="font-medium">{t("Kassa qo'shish")}</span>
		</Button>
	);
}
