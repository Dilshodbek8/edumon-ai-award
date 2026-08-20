import { usePagination } from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { TStudentDiscountResult } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	data: TStudentDiscountResult[];
}
export const StudentDiscountMobile: FC<Props> = ({ data }) => {
	const { t } = useTranslation();
	const { page, take } = usePagination();

	return (
		<>
			{data?.map((element, index) => {
				return (
					<Card key={element.id} className="my-2 w-full shadow-sm">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div>
								<h2>
									№
									{calculatePaginatedRowIndex({
										page,
										take,
										rowIndex: index,
									})}
								</h2>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={<EllipsesText name={element?.description} />}
									label="Sabab"
								/>
								<CardListSection
									content={
										<p>
											{formatNumberWithSpace(element?.real_price)} {t("so'm")}
										</p>
									}
									label="Asl narxi"
								/>
								<CardListSection
									content={
										<p>
											{formatNumberWithSpace(element?.discount_price)}&nbsp;
											{t("so'm")}
										</p>
									}
									label="Chegirma narxi"
								/>
								<CardListSection
									content={formatDateLocal(element?.from_date)}
									label="Dan"
								/>
								<CardListSection
									content={formatDateLocal(element?.to_date)}
									label="Gacha"
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
