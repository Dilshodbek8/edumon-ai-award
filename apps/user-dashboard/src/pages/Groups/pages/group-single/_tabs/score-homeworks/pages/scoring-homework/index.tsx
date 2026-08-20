import {
	useStudentHomeworkControllerGetStudentHomeworkResult,
	useStudentHomeworkControllerMarkStudentHomework,
	useTestControllerFindOne,
	handleApiError,
} from '@esm-front/shared';
import { Button, FullScreenLoader, Wrapper } from '@esm-front/shared-ui';
import { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, EyeIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { RenderStudentHomeworkWithType } from './_components/render-student-homework';
import { ScoreStudentHomeworkForm } from './_components/score-student-homework-form';
import { IELTSReviewWrapper } from './_components/ielts-review-wrapper';

const ScoreingHomework = () => {
	const params = useParams<{ id: string }>();
	const { t } = useTranslation();
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	const { data: result, isLoading: isLoadingResult } =
		useStudentHomeworkControllerGetStudentHomeworkResult(params?.id!, {
			query: {
				enabled: !!params?.id,
			},
		});

	const { mutateAsync: markHomework, isPending: isSubmitting } =
		useStudentHomeworkControllerMarkStudentHomework();

	const homework = result?.student_homework?.homework;
	// The homework is *flagged* IELTS via ielts_test_scope.
	const hasIeltsScope =
		(homework as { type?: string })?.type === HomeworkThemeCreationDto.TEST &&
		!!(homework as { ielts_test_scope?: string })?.ielts_test_scope;
	const testId = (homework as { test_id?: string })?.test_id;

	// Fetch full test data for IELTS tests (includes sections with questions)
	const { data: testData, isLoading: isLoadingTest } = useTestControllerFindOne(
		testId!,
		{
			query: {
				enabled: !!testId && hasIeltsScope,
			},
		},
	);

	if (isLoadingResult || !result || (hasIeltsScope && isLoadingTest)) {
		return <FullScreenLoader />;
	}

	// Only use the IELTS review when the test ACTUALLY has IELTS skill sections.
	// A regular test that merely carries ielts_test_scope (no sections) must fall
	// back to the normal quiz view — otherwise the IELTS wrapper renders an empty
	// "Summary" with no content (no skills to show).
	const isIELTSHomework =
		hasIeltsScope &&
		!!(
			testData as { sections?: { skill_type?: string }[] } | undefined
		)?.sections?.some((s) => !!s?.skill_type);

	const handleIELTSScoreSubmit = async (
		score: number,
		feedback: string,
		sectionScores?: Record<string, { score: number; feedback?: string }>,
		skillScores?: Record<
			string,
			number | Record<string, { score: number; feedback?: string }>
		>,
	) => {
		try {
			// Merge new skill scores with existing ones to preserve scores from other skills
			const existingSkillScores = (result?.student_homework?.skill_scores ||
				{}) as Record<
				string,
				number | Record<string, { score: number; feedback?: string }>
			>;
			const mergedSkillScores = {
				...existingSkillScores,
				...skillScores,
			};

			// Merge section scores as well
			const existingSectionScores = (result?.student_homework?.section_scores ||
				{}) as Record<string, { score: number; feedback?: string }>;
			const mergedSectionScores = sectionScores
				? { ...existingSectionScores, ...sectionScores }
				: existingSectionScores;

			// Note: section_scores and skill_scores are supported by the backend DTO
			// but may not be in generated types yet. Cast to any to avoid TS error.
			await markHomework({
				data: {
					feedback,
					score,
					section_scores:
						Object.keys(mergedSectionScores).length > 0
							? mergedSectionScores
							: undefined,
					skill_scores:
						Object.keys(mergedSkillScores).length > 0 ? mergedSkillScores : undefined,
				} as Parameters<typeof markHomework>[0]['data'],
				studentHomeworkId: params?.id!,
			});
			toast.success(t('Baholash va fikr-mulohazalar muvaffaqiyatli yuborildi'));
			// Refresh the lecture-date list/score table (the backend recalculates
			// the final score), then return to the homework list.
			queryClient.invalidateQueries({ queryKey: ['student-homework'] });
			queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
			navigate(-1);
		} catch (err) {
			handleApiError(err);
		}
	};

	return (
		<Wrapper>
			<div className="flex my-2 items-center gap-2 flex-wrap">
				<Button
					variant="outline"
					className="flex items-center gap-2"
					onClick={() => navigate(-1)}
				>
					<ArrowLeft className="h-5 w-5" />
					{t('Guruh uyga vazifalariga qaytish')}
				</Button>
				{homework &&
					(homework as { type?: string; test_id?: string }).type ===
						HomeworkThemeCreationDto.TEST &&
					(homework as { test_id?: string }).test_id && (
						<Button
							variant="outline"
							icon={<EyeIcon />}
							onClick={() =>
								navigate(
									`/learning-hub/tests/create?testId=${(homework as { test_id: string }).test_id}`,
								)
							}
						>
							{t("Testni ko'rish")}
						</Button>
					)}
			</div>

			{isIELTSHomework && testData ? (
				<IELTSReviewWrapper
					result={result}
					test={testData}
					onScoreSubmit={handleIELTSScoreSubmit}
					isSubmitting={isSubmitting}
				/>
			) : (
				<>
					<RenderStudentHomeworkWithType
						studentAnswers={result.student_answers || []}
						// @ts-expect-error - Backend returns homework as generic object, but runtime matches HomeworkResponseDto
						homework={homework}
					/>
					<ScoreStudentHomeworkForm
						disabled={result.student_answers?.length === 0}
						result={result}
					/>
				</>
			)}
		</Wrapper>
	);
};

export default ScoreingHomework;
