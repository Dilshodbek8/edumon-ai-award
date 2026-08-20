import { useTranslationHook, usePagination } from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	type OptionType,
} from '@esm-front/shared-ui';
import type { EntHistoryType, TCourse } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
	parseJSON,
} from '@esm-front/shared/utils';
import { format } from 'date-fns';
import { t } from 'i18next';
import { MinusIcon } from 'lucide-react';
import { useCallback } from 'react';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import EntStatusBadge from '../../entity-status';

interface Props {
	genderOptions: OptionType[];
	history: EntHistoryType[];
	courses: TCourse[];
}

export default function EntHistoryMobile({
	history,
	genderOptions,
	courses,
}: Props) {
	const { page, take } = usePagination();
	const { translate } = useTranslationHook();

	const getCourseName = useCallback(
		(course_id: string) => {
			const course = courses?.find((course) => course.id === course_id);
			return translate(course, 'name');
		},
		[courses],
	);

	return (
		<>
			{history.map((element, index) => {
				return (
					<Card key={element.id} className="my-2 w-full shadow-sm">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">
									<span className="mr-1">№</span>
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
									content={`${element?.name} ${element?.surname}`}
									label={t('FIO')}
								/>
								<CardListSection
									content={element?.email ? element?.email : <MinusIcon />}
									label={t('Email')}
								/>
								<CardListSection
									content={formatPhoneNumberIntl(element.phone_number)}
									label={t('Tel')}
								/>
								<CardListSection
									content={
										element?.birth_day ? (
											formatDateLocal(element?.birth_day)
										) : (
											<MinusIcon />
										)
									}
									label={t("Tug'ilgan kuni")}
								/>
								<CardListSection
									content={
										element?.telegram_username ? (
											`@${element?.telegram_username}`
										) : (
											<MinusIcon />
										)
									}
									label={t('Telegram')}
								/>

								<CardListSection
									label={t('Jinsi')}
									content={
										element?.gender ? (
											genderOptions?.find(
												(gender) => gender.value === String(element?.gender),
											)?.label
										) : (
											<MinusIcon />
										)
									}
								/>
								<CardListSection
									label={t('Holati')}
									content={
										element?.status ? (
											<EntStatusBadge status={element?.status} />
										) : (
											<MinusIcon />
										)
									}
								/>
								<CardListSection
									label={t('Kurs')}
									content={
										element?.course_id ? getCourseName(element?.course_id) : <MinusIcon />
									}
								/>
								<CardListSection
									label={t('Xodim')}
									content={
										element?.manager?.id ? (
											`${element?.manager?.first_name} ${element?.manager?.last_name}`
										) : (
											<MinusIcon />
										)
									}
								/>

								<CardListSection
									label={t("So'nggi holati")}
									content={format(element?.created_at, 'dd.MM.yyyy HH:mm:ss')}
								/>

								<CardListSection
									label={t('Manba')}
									content={
										!parseJSON(element?.lead_source) ? (
											<MinusIcon />
										) : (
											<p>{parseJSON(element?.lead_source)?.name}</p>
										)
									}
								/>

								<CardListSection
									label={t("Bo'lim")}
									content={
										!parseJSON(element?.lead_section) ? (
											<MinusIcon />
										) : (
											<p>{parseJSON(element?.lead_section)?.title}</p>
										)
									}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
