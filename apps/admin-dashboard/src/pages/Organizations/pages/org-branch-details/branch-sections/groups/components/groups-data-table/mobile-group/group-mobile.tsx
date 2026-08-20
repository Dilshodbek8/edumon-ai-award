import { useTranslationHook, usePagination } from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type { GroupData } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface Props {
	data: GroupData[];
}

export function GroupMobile({ data }: Props) {
	const { translate } = useTranslationHook();

	const { page, take } = usePagination();
	const navigate = useNavigate();

	const { t } = useTranslation();

	return (
		<>
			{data?.map((element, index) => {
				const rowIndex = calculatePaginatedRowIndex({
					page,
					take,
					rowIndex: index,
				});

				return (
					<Card
						onClick={() => navigate(`/groups/${element.id}`)}
						key={element.id}
						className="my-2 w-full"
					>
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2>№ {rowIndex}</h2>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										<EllipsesText
											name={element?.name}
											side="bottom"
											align="center"
											className="max-w-xs"
										/>
									}
									label={t('Guruh nomi')}
								/>

								<CardListSection
									content={
										<EllipsesText
											className="max-w-xs"
											name={translate(element.course, 'name')}
											side="bottom"
											align="center"
										/>
									}
									label={t('Kurslar')}
								/>
								<CardListSection
									content={
										<span>
											{element?.teacher ? (
												`${element?.teacher?.first_name} ${element?.teacher?.last_name}`
											) : (
												<MinusIcon />
											)}
										</span>
									}
									label={t("O'qituvchi")}
								/>
								<CardListSection
									content={<GroupOfStudentBadge status={element?.status} />}
									label={t('Guruh holati')}
								/>
								<CardListSection
									content={
										<>
											{formatDateLocal(element?.started_at)} {'-'}&nbsp;
											{formatDateLocal(element.completed_at)}
										</>
									}
									label={t('Dan - Gacha')}
								/>
								<CardListSection
									content={
										<span>
											{element?.room ? `${element?.room?.name}` : <MinusIcon />}
										</span>
									}
									label={t('Xona')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
