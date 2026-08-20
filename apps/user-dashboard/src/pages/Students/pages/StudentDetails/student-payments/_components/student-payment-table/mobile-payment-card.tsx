import {
	useTranslationHook,
	useLocale,
	usePagination,
} from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
} from '@esm-front/shared-ui';
import type { Transactions } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatCurrency,
	formatDateLocal,
} from '@esm-front/shared/utils';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckTransactionCategory } from '../check-payment-type';

interface Props {
	readonly data: Transactions[];
}

export const MobileStudentPaymentCard: FC<Props> = ({ data }) => {
	const { page, take } = usePagination();
	const { translate } = useTranslationHook();
	const { t } = useTranslation();
	const { currentLocalDateStringLang } = useLocale();

	return (
		<>
			{data?.map((element, index) => {
				const rowIndex = calculatePaginatedRowIndex({
					page,
					take,
					rowIndex: index,
				});

				return (
					<Card key={element.id} className="my-2 w-full shadow-sm">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<h2 className="font-normal text-sm">№ {rowIndex}</h2>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										element?.group?.name ??
										element?.allocations
											?.map((allocation) => allocation.group?.name)
											.filter(Boolean)
											.join(', ')
									}
									label={t('Guruh')}
								/>
								<CardListSection
									content={<p>{formatDateLocal(element?.created_at)}</p>}
									label={t('Sana')}
								/>
								<CardListSection
									content={<p>{translate(element?.payment_method, 'name')}</p>}
									label={t("To'lov turi")}
								/>

								<CardListSection
									label={t('Qiymat')}
									content={
										<CheckTransactionCategory
											transaction_category={element?.transaction_category!}
											amount={formatCurrency(
												element?.amount,
												currentLocalDateStringLang,
												'UZS',
												0,
											)}
										/>
									}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
