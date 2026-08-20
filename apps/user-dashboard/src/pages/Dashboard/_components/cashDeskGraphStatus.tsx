import { useTransactionCategoryControllerFindAll } from '@esm-front/shared';
import { useTranslationHook } from '@esm-front/shared/hooks';
import { Skeleton } from '@esm-front/shared-ui';
import type { TransactionsCategory } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const CATEGORY_DOT: Record<string, string> = {
	INCOME: '#10B981',
	OUTCOME: '#F43F5E',
	TRANSFER: '#F59E0B',
};

export function CashDeskGraphStatus() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { data: transactionCategories, isLoading } =
		useTransactionCategoryControllerFindAll<TransactionsCategory[]>();
	const { translate } = useTranslationHook();

	function handleNavigate(value: number) {
		navigate(`/check-out?selectedCategory=${value}`);
	}

	return (
		<div className="flex flex-wrap items-center gap-2">
			{isLoading ? (
				<>
					<Skeleton className="h-7 w-20 rounded-full" />
					<Skeleton className="h-7 w-24 rounded-full" />
				</>
			) : (
				transactionCategories?.map((tx) => {
					const dotColor = CATEGORY_DOT[tx.type] ?? '#94A3B8';
					return (
						<button
							type="button"
							key={tx.id}
							onClick={() => handleNavigate(tx.id)}
							className="fin-pill cursor-pointer"
						>
							<span
								className="h-2 w-2 rounded-full"
								style={{
									backgroundColor: dotColor,
									boxShadow: `0 0 8px ${dotColor}80`,
								}}
							/>
							{t(translate(tx, 'name'))}
						</button>
					);
				})
			)}
		</div>
	);
}
