import { StudentStatus } from '@esm-front/shared';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type { GroupStudent } from '@esm-front/shared/types';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { StudentInsightsDialog } from './student-insights-dialog';

interface Props {
	readonly groupStudents: Array<GroupStudent>;
}

const AiReportsMobile: FC<Props> = ({ groupStudents }) => {
	const { t } = useTranslation();

	return (
		<>
			{groupStudents?.map((el, index) => {
				return (
					<Card className="my-2 w-full" key={el.id}>
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">
									<span className="mr-1">№</span>
									{index + 1}
								</h2>
								<StudentInsightsDialog
									studentIdentifier={el?.student?.id as string}
									disableAiReports={el.status_in_group === StudentStatus.NOT_ACTIVE}
								/>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										<EllipsesText
											name={`${el?.student?.first_name} ${el?.student?.last_name}`}
											side="bottom"
											align="center"
											className="max-w-xs"
										/>
									}
									label={t('FIO')}
								/>

								<CardListSection
									content={
										<GroupOfStudentBadge
											status={el?.status_in_group as GroupOfStudentEnum}
										/>
									}
									label={t('Holati')}
								/>
								<CardListSection
									content={
										<span>
											{formatPhoneNumberIntl(el?.student?.phone_number as string)}
										</span>
									}
									label={t('Tel')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};

export default AiReportsMobile;
