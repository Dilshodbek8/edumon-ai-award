import { usePagination } from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { TRequest } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';
import { RequestsDetailsViewModal } from '../details-view-modal';
import { RequestsStatus } from '../requests-status';
interface Props {
	requests: TRequest[];
}
export const MobileRequests = ({ requests }: Props) => {
	const { take, page } = usePagination();
	const { t } = useTranslation();

	return (
		<>
			{requests?.map((element, index) => {
				return (
					<Card className="my-2 w-full" key={element?.id}>
						{/* Card header */}
						<CardHeader className="rounded-md border-b bg-secondary p-3">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">
									№
									{calculatePaginatedRowIndex({
										page,
										take,
										rowIndex: index,
									})}
								</h2>
								<div className="flex gap-2">
									<RequestsDetailsViewModal request={element} />
								</div>
							</div>
						</CardHeader>

						<CardContent className="p-3">
							<ul>
								<CardListSection
									content={
										<EllipsesText
											name={element?.product?.title}
											align="center"
											side="bottom"
										/>
									}
									label={t('So"ralgan mahsulot')}
								/>
								<CardListSection
									content={
										<div>
											<p>
												{`${element?.student?.first_name} ${element?.student?.last_name}`}
											</p>
										</div>
									}
									label={t('Tomonidan')}
								/>
								<CardListSection
									content={
										<div>{formatNumberWithSpace(element?.product?.cost_coin)}</div>
									}
									label={t('Narxi')}
								/>
								<CardListSection
									label={t('Sana')}
									content={<p>{formatDateLocal(element?.created_at)}</p>}
								/>
								<CardListSection
									label={t('Holati')}
									content={<RequestsStatus status={element?.status} />}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
