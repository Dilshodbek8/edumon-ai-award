import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
	renderStudentTags,
} from '@esm-front/shared-ui';
import type { StudentType } from '@esm-front/shared/types';
import { MinusIcon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface Props {
	students: StudentType[];
}

export const MobileStudentCard: FC<Props> = ({ students }) => {
	const navigate = useNavigate();

	const { renderTags } = renderStudentTags();
	const { t } = useTranslation();

	return (
		<>
			{students?.map((student, index) => (
				<Card
					key={student.id}
					onClick={() => navigate(`/students/${student.id}`)}
					className="my-2 w-full"
				>
					<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
						<div className="flex items-center justify-between">
							<h2 className="font-normal text-sm">№ {index + 1}</h2>
						</div>
					</CardHeader>
					<CardContent className="p-2">
						<ul>
							<CardListSection
								content={
									<EllipsesText
										name={`${student?.first_name} ${student?.last_name}`}
										side="bottom"
										align="start"
									/>
								}
								label="FIO"
							/>

							<CardListSection
								content={
									student?.email ? <EllipsesText name={student?.email} /> : <MinusIcon />
								}
								label="Email"
							/>
							<CardListSection
								content={
									<>
										{student?.phone_number?.includes('+')
											? student?.phone_number
											: `+${student?.phone_number}`}
										&nbsp;
									</>
								}
								label={t('Tel')}
							/>
							<CardListSection
								content={renderTags(student?.tags)}
								label={t('Teglari')}
							/>
						</ul>
					</CardContent>
				</Card>
			))}
		</>
	);
};
