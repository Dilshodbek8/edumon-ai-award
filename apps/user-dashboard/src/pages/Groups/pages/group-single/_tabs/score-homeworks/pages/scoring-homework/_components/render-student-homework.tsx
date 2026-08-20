import { EmptyPlaceholder } from '@esm-front/shared-ui';
import { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import type {
	StudentAnswerWithQuestionDto,
	HomeworkResponseDto,
} from '@esm-front/shared';
import { NotebookIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { HomeworkSection } from './homework-type-file';
import { HomeworksTextView } from './homework-type-text';
import { VocabularyHomeworkResults } from './homework-type-vocabulary';
import { QuizInterface } from './quiz-interface';

export function RenderStudentHomeworkWithType({
	homework,
	studentAnswers,
}: {
	homework: HomeworkResponseDto;
	studentAnswers: StudentAnswerWithQuestionDto[];
}) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const params = useParams<{ id: string }>();

	// For vocabulary homework, we don't check studentAnswers length
	// because we show CardProgress data instead
	if (
		homework?.type !== HomeworkThemeCreationDto.VOCABULARY &&
		studentAnswers?.length === 0
	) {
		return (
			<EmptyPlaceholder className="border-none">
				<EmptyPlaceholder.Icon icon={<NotebookIcon />} />
				<EmptyPlaceholder.Title className="text-2xl">
					{t('Topshirilgan vazifa mavjud emas')}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description className="text-base">
					{t(
						"Ushbu talaba vazifani topshirmagan. Boshqa uy vazifalarini ko'rish uchun ortga qaytishingiz mumkin",
					)}
				</EmptyPlaceholder.Description>
				<EmptyPlaceholder.Btn onClick={() => navigate(-1)}>
					{t("Yo'qlamaga qaytish")}
				</EmptyPlaceholder.Btn>
			</EmptyPlaceholder>
		);
	}

	if (!homework) return null;

	switch (homework.type) {
		case HomeworkThemeCreationDto.TEXT:
			return (
				<HomeworkContainer>
					<HomeworksTextView studentAnswers={studentAnswers} homework={homework} />
				</HomeworkContainer>
			);
		case HomeworkThemeCreationDto.FILE:
			return (
				<HomeworkContainer>
					<HomeworkSection studentAnswers={studentAnswers} homework={homework!} />
				</HomeworkContainer>
			);
		case HomeworkThemeCreationDto.TEST:
			return <QuizInterface studentAnswers={studentAnswers} />;
		case HomeworkThemeCreationDto.VOCABULARY:
			return (
				<HomeworkContainer>
					<VocabularyHomeworkResults studentHomeworkId={params?.id!} />
				</HomeworkContainer>
			);
	}
}

function HomeworkContainer({ children }: { children: ReactNode }) {
	return (
		<div className="mx-auto w-full rounded-lg bg-background p-2">{children}</div>
	);
}
