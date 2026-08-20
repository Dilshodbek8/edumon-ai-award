import { PermissionAction, PermissionType } from '@esm-front/shared';
import { useTranslationHook } from '@esm-front/shared/hooks';
import { Button, FilterToggleButton, Skeleton } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	Transactions,
	TransactionsCategory,
} from '@esm-front/shared/types';
import { typeMap } from '@esm-front/shared/variables';
import { Banknote, PlusIcon } from 'lucide-react';
import type { Dispatch, FC, JSX, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import type { TransactionsProps } from '..';
import PermissionWrapper from '../../../../components/permission-handler/permissionWrapper';
import { checkCategoryBtnColorClass } from '../utils/main';

interface Props {
	data: APIResponse<Transactions>;
	setActions: Dispatch<SetStateAction<TransactionsProps>>;
	setIsFilterOpen: Dispatch<SetStateAction<boolean>>;
	isLoading: boolean;
	categories: Array<TransactionsCategory>;
}

export const TransactionsHeader: FC<Props> = (props) => {
	const {
		data: transactionsData,
		setActions,
		setIsFilterOpen,
		isLoading,
		categories,
	} = props;

	const { t } = useTranslation();
	const navigate = useNavigate();

	const [filterCash] = useQueryState('filter_cash', parseAsString);
	const [filterType] = useQueryState('filter_type', parseAsString);
	const [selectedCategory] = useQueryState('selectedCategory', parseAsString);
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);

	const activeFilterCount = [
		filterCash,
		filterType,
		selectedCategory,
		fromDate,
		toDate,
	].filter(Boolean).length;

	if (isLoading) {
		return (
			<div className="flex items-end justify-end gap-2">
				{Array.from({ length: 3 }).map((_, index) => (
					<Skeleton key={index} className="h-10 w-24 border-2" />
				))}
			</div>
		);
	}

	const hasCategories = !!categories && categories.length > 0;
	const total = transactionsData?.meta?.total;

	return (
		<header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-r from-white via-white to-primary/[0.04] px-5 py-4 md:flex-nowrap dark:border-slate-800 dark:from-slate-950 dark:via-slate-950 dark:to-primary/10">
			<span
				aria-hidden="true"
				className="pointer-events-none absolute -top-10 -left-10 h-24 w-24 rounded-full bg-primary/10 blur-2xl"
			/>

			<div className="flex items-center gap-3 responsive-xs:flex-col responsive-xs:items-start">
				<div className="flex items-center gap-2.5">
					<span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<Banknote className="h-4 w-4" />
						<span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-background" />
					</span>
					<div>
						<p className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
							{t('Moliyaviy')}
						</p>
						<h1 className="text-base font-semibold leading-tight tracking-tight md:text-lg">
							{t("Tranzaksiyalar Ro'yhati")}
						</h1>
					</div>
				</div>

				<span
					className="inline-flex w-max items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 font-mono text-[11px] tabular-nums text-primary"
					aria-live="polite"
				>
					<span className="inline-block h-1.5 w-1.5 rounded-full bg-primary/70" />
					{total ? `${total} ${t('tranzaksiyalar')}` : t('Mavjud emas')}
				</span>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.TRANSACTIONS}
				>
					{hasCategories ? (
						<>
							{categories.map((item) => (
								<TransactionActionButton
									key={item.id}
									icon={<Banknote className="h-4 w-4" />}
									item={item}
									setActions={setActions}
								/>
							))}
						</>
					) : (
						<Button
							icon={<PlusIcon className="h-4 w-4" />}
							onClick={() => navigate('/settings?current=transaction-types')}
							size="md"
							className="w-max"
						>
							{t("Tranzaksiya qo'shish")}
						</Button>
					)}
				</PermissionWrapper>
				<FilterToggleButton
					activeCount={activeFilterCount}
					onClick={() => setIsFilterOpen((prev) => !prev)}
				/>
			</div>
		</header>
	);
};

interface TransactionActionButtonProps {
	icon: JSX.Element;
	item: TransactionsCategory;
	setActions: Dispatch<TransactionsProps>;
}

const TransactionActionButton: FC<TransactionActionButtonProps> = ({
	icon,
	item,
	setActions,
}) => {
	const [, setTransactionCategoryId] = useQueryState(
		'transactionCategoryId',
		parseAsString,
	);

	const { translate } = useTranslationHook();
	function handleOnClick() {
		setTransactionCategoryId(String(item?.id));
		const actionType = typeMap[item.type];
		if (actionType) {
			setActions({ isOpen: true, type: actionType });
		}
	}

	return (
		<Button
			variant="outline"
			icon={icon}
			onClick={handleOnClick}
			className={checkCategoryBtnColorClass(item)}
		>
			{translate(item, 'name')}
		</Button>
	);
};
