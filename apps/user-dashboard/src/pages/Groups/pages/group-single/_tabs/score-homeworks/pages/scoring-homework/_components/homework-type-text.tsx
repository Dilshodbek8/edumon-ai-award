import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	EmptyPlaceholder,
	LinkPreview,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import type {
	StudentAnswerWithQuestionDto,
	HomeworkResponseDto,
} from '@esm-front/shared';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { NotebookIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import StudentHomeworkFilePreview from './student-homework-file-preview';

interface Props {
	homework: HomeworkResponseDto;
	studentAnswers: StudentAnswerWithQuestionDto[];
}

export function HomeworksTextView({ homework, studentAnswers }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { userData } = useUserStore();
	return (
		<div className="space-y-4">
			<Card>
				<CardHeader>
					<CardTitle className="mb-1 font-medium text-2xl">
						{t('Uyga vazifa')}
					</CardTitle>
				</CardHeader>
				<CardContent className="p-4">
					<MinimalTiptapEditor
						readOnly
						hideToolbar
						className="border-none p-3 shadow-none outline-none"
						value={homework?.description!}
						organizationId={userData?.active_org_id}
					/>
				</CardContent>
			</Card>

			<Card>
				{studentAnswers?.length > 0 && (
					<CardHeader>
						<CardTitle className="mb-1 font-medium text-2xl">
							{t('Yuborilgan topshiriqlar')}
						</CardTitle>
						<CardDescription className="text-sm">
							{t("Bu yerda yuborilgan topshirqning manbasini ko'rishingiz mumkun")}
						</CardDescription>
					</CardHeader>
				)}
				<CardContent className="p-4">
					{studentAnswers?.length === 0 ? (
						<EmptyPlaceholder className="border-none">
							<EmptyPlaceholder.Icon icon={<NotebookIcon />} />
							<EmptyPlaceholder.Title className="lg:text-2xl text-lg">
								{t('Topshirilgan vazifa mavjud emas')}
							</EmptyPlaceholder.Title>
							<EmptyPlaceholder.Description className="lg:text-base text-sm">
								{t(
									"Ushbu talaba vazifani topshirmagan. Boshqa uy vazifalarini ko'rish uchun ortga qaytishingiz mumkin",
								)}
							</EmptyPlaceholder.Description>
							<EmptyPlaceholder.Btn onClick={() => navigate(-1)}>
								{t("Yo'qlamaga qaytish")}
							</EmptyPlaceholder.Btn>
						</EmptyPlaceholder>
					) : (
						studentAnswers.map((answer) => {
							return (
								<div key={answer?.id}>
									{answer?.text_answer && (
										<MinimalTiptapEditor
											readOnly
											hideToolbar
											className="border-none p-3 shadow-none outline-none"
											value={answer?.text_answer}
											organizationId={userData?.active_org_id}
										/>
									)}

									{answer?.answer_file_id && (
										<StudentHomeworkFilePreview
											fileIdentifier={answer?.answer_file_id as unknown as string}
										/>
									)}
									{answer?.answer_file_url && (
										<LinkPreview url={answer?.answer_file_url!}>
											<p className="text-primary underline">{answer?.answer_file_url!}</p>
										</LinkPreview>
									)}
								</div>
							);
						})
					)}
				</CardContent>
			</Card>
		</div>
	);
}
