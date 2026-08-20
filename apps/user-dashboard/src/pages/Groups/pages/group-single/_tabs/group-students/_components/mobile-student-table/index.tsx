import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
	FinancialSituationBadge,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type {
	FinancialStatusEnum,
	GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { GroupStudent } from '@esm-front/shared/types';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { StudentColumnsActions } from '../student-columns-actions';

interface Props {
	readonly studentList: GroupStudent[];
}

export function MobileStudentTable({ studentList }: Props) {
	const { t } = useTranslation();
	return (
		<>
			{studentList.map((student: GroupStudent, index) => (
				<Card key={student.id} className="my-2 w-full">
					<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
						<div className="flex items-center justify-between">
							<h2 className="font-normal text-sm">№ {index + 1}</h2>
							<StudentColumnsActions row={student} />
						</div>
					</CardHeader>
					<CardContent className="p-2">
						<ul>
							<CardListSection
								content={
									<EllipsesText
										name={`${student?.student?.first_name} ${student?.student?.last_name}`}
										side="bottom"
										align="start"
									/>
								}
								label={t('FIO')}
							/>

							<CardListSection
								content={
									<p>
										{formatNumberWithSpace(student?.balance)} {"so'm"}
									</p>
								}
								label={t('Balans')}
							/>
							<CardListSection
								content={
									<GroupOfStudentBadge
										className="text-sm"
										status={student?.status_in_group as GroupOfStudentEnum}
									/>
								}
								label={t('Holati')}
							/>

							<CardListSection
								content={
									<p>
										{formatPhoneNumberIntl(student?.student?.phone_number as string)}
									</p>
								}
								label={t('Tel')}
							/>
							<CardListSection
								content={
									<FinancialSituationBadge
										financial_status_in_group={
											student?.financial_status_in_group as FinancialStatusEnum
										}
									/>
								}
								label={t('Moliyaviy holati')}
							/>
							<CardListSection
								content={<p>{formatNumberWithSpace(student?.coins)} coin</p>}
								label={t('Coinlar soni')}
							/>
						</ul>
					</CardContent>
				</Card>
			))}
		</>
	);
}
