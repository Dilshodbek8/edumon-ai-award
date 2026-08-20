import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	EllipsesText,
	LinkPreview,
} from '@esm-front/shared-ui';
import type {
	StudentAnswerWithQuestionDto,
	HomeworkResponseDto,
} from '@esm-front/shared';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import StudentHomeworkFilePreview from './student-homework-file-preview';

interface Props {
	homework: HomeworkResponseDto;
	studentAnswers: StudentAnswerWithQuestionDto[];
}

export const HomeworkSection: FC<Props> = ({ homework, studentAnswers }) => {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-2">
			<Card className="m-2 w-full border">
				<CardHeader>
					<CardTitle className="mb-1 font-medium text-2xl">
						{t('Uyga vazifa')}
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="my-3">
						{homework?.file_id && (
							<StudentHomeworkFilePreview
								fileIdentifier={homework?.file_id as unknown as string}
							/>
						)}

						{homework?.file_url && (
							<LinkPreview
								className="my-4 block font-medium underline"
								url={homework?.file_url!}
							>
								<EllipsesText name={homework?.file_url!} />
							</LinkPreview>
						)}
					</div>
				</CardContent>
			</Card>

			<Card className="m-2 w-full border">
				<CardHeader>
					<CardTitle className="mb-1 font-medium text-2xl">
						{t('Yuborilgan topshiriqlar')}
					</CardTitle>
					<CardDescription className="text-sm">
						{t("Bu yerda yuborilgan topshirqning manbasini ko'rishingiz mumkun")}
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="my-3">
						{studentAnswers?.map((el) => {
							return (
								<div key={el.id} className="w-full space-y-2">
									{el?.answer_file_url && (
										<LinkPreview
											className="my-4 block font-medium underline"
											url={el?.answer_file_url!}
										>
											<EllipsesText name={el?.answer_file_url!} />
										</LinkPreview>
									)}

									{el?.answer_file_id && (
										<StudentHomeworkFilePreview
											fileIdentifier={el?.answer_file_id as unknown as string}
										/>
									)}
								</div>
							);
						})}
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
