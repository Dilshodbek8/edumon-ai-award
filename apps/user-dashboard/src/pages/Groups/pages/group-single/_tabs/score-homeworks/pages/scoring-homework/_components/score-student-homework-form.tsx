import {
	handleApiError,
	useAIFunctionControllerCheckHomework,
	useStudentHomeworkControllerMarkStudentHomework,
} from '@esm-front/shared';
import {
	Button,
	cn,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	MinimalTiptapEditor,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import type {
	StudentHomeworkResultResponseDto,
	StudentHomeworkTestQuestionDto,
} from '@esm-front/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { Calculator, SparklesIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import {
	type ScoreStudentHomeworkSchemaType,
	scoreStudentHomeworkSchema,
} from '../_schema/score-student-homework';
import type { IAIFeedback } from '../types/ai-feedback';
import { calculateAnswers } from '../utils/find-test-answers-stat';

interface Props {
	result: StudentHomeworkResultResponseDto;
	disabled: boolean;
}

export function ScoreStudentHomeworkForm({ result, disabled }: Props) {
	const { t } = useTranslation();
	const params = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { userData } = useUserStore();
	const queryClient = useQueryClient();

	const [aiResponse, setAiResponse] = useState<IAIFeedback>({
		feedback: '',
		usage: {
			promptTokens: 0,
			completionTokens: 0,
			obj: {
				messages: [
					{
						role: 'user',
						content: [
							{
								type: 'text',
								content: '',
							},
						],
					},
				],
				prompt: '',
			},
		},
	});

	const { isPending, mutate } =
		useStudentHomeworkControllerMarkStudentHomework();

	const { mutateAsync: checkHomework, isPending: checkHomeworkPending } =
		useAIFunctionControllerCheckHomework({
			mutation: {
				onSuccess: (response) => {
					const typedResponse = response as unknown as IAIFeedback;
					toast.success(t('AI orqali tekshirildi'));
					setAiResponse(typedResponse);
				},
				onError: (err) => handleApiError(err),
			},
		});

	// Per-homework maximum (Homework.max_score). Used for the AI hint label and,
	// for TEST homeworks, to auto-calculate the score from correct answers.
	const homework = result?.student_homework?.homework as
		| { type?: string; max_score?: number }
		| undefined;
	const maxScore = homework?.max_score;
	const savedScore = result?.student_homework?.score;
	// Vocabulary homework is auto-graded against the word bank — there's no free
	// text for the AI to grade, so the AI-check button is hidden for this type.
	const isVocabulary = homework?.type === HomeworkThemeCreationDto.VOCABULARY;
	// graded_at is set whenever a teacher marks the homework — the authoritative
	// signal that the saved score is a real grade (not a stale pre-grade value).
	const isGraded = !!(
		result?.student_homework as { graded_at?: string | Date | null } | undefined
	)?.graded_at;

	// A TEST is objectively scorable: score = round(maxScore × correct / total).
	// Other types (text/file) need human judgement, so there's nothing to prefill.
	const autoTestScore = useMemo(() => {
		if (
			homework?.type !== HomeworkThemeCreationDto.TEST ||
			typeof maxScore !== 'number'
		) {
			return null;
		}
		const answers = result?.student_answers || [];
		const questions = answers
			.map((a) => a.test_question)
			.filter((q) => q !== undefined) as StudentHomeworkTestQuestionDto[];
		if (questions.length === 0) return null;
		const { correctedAnswersCount, totalAnswersCount } = calculateAnswers(
			questions,
			answers,
			questions.length,
		);
		if (totalAnswersCount === 0) return null;
		return {
			correct: correctedAnswersCount,
			total: totalAnswersCount,
			score: Math.round((correctedAnswersCount / totalAnswersCount) * maxScore),
		};
	}, [homework?.type, maxScore, result?.student_answers]);

	const form = useForm<ScoreStudentHomeworkSchemaType>({
		resolver: zodResolver(scoreStudentHomeworkSchema(t)),
		mode: 'onSubmit',
		defaultValues: {
			// Already graded → show the saved grade (incl. 0). Not graded yet → for a
			// TEST prefill the auto-calculated score (`??` keeps a calculated 0). This
			// way a fresh test is pre-filled, but a saved grade is never overwritten.
			score_for_homework: isGraded
				? savedScore
				: (autoTestScore?.score ?? savedScore),
			feedback: result?.student_homework?.feedback,
		},
	});

	const {
		control,
		reset,
		handleSubmit,
		formState: { errors },
	} = form;

	const aiSuggestedScore =
		typeof aiResponse?.score === 'number' ? aiResponse.score : null;

	useEffect(() => {
		// setValue (NOT reset) — reset would wipe the other field. The AI fills
		// BOTH the feedback and the suggested score; the teacher reviews/edits.
		if (aiResponse?.feedback) {
			form.setValue('feedback', aiResponse.feedback, { shouldValidate: true });
		}
		if (typeof aiResponse?.score === 'number') {
			form.setValue('score_for_homework', aiResponse.score, {
				shouldValidate: true,
			});
		}
	}, [aiResponse]);

	function onSubmit(values: ScoreStudentHomeworkSchemaType) {
		const { score_for_homework, feedback } = values;

		mutate(
			{
				data: { feedback: feedback!, score: score_for_homework },
				studentHomeworkId: params?.id!,
			},
			{
				onSuccess: () => {
					toast.success(t('Baholash va fikr-mulohazalar muvaffaqiyatli yuborildi'));
					// Refresh the surfaces that show this score: the scoring page
					// result (so re-open shows the saved grade) and the lecture-date
					// list/score table (the backend recalculates the final score).
					queryClient.invalidateQueries({ queryKey: ['student-homework-result'] });
					queryClient.invalidateQueries({ queryKey: ['student-homework'] });
					queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
					// Return to the homework list once saved (matches Bekor qilish /
					// the back button). The list refetches via the invalidations above.
					navigate(-1);
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	const handleAICheck = () => {
		checkHomework({
			data: {
				branch_id: userData?.active_branch_id!,
				organization_id: userData?.active_org_id!,
				student_homework_id: result?.student_homework?.id,
			},
		});
	};

	return (
		<Form {...form}>
			<div className="flex flex-col gap-2 mt-5">
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex flex-col gap-2 space-y-4 py-2"
				>
					<div>
						<div className="flex items-center justify-between gap-2">
							<FormNumberInput
								control={control}
								disabled={disabled}
								isRequired
								thousandSeparator=" "
								label={t('Uyga vazifa bali')}
								name={'score_for_homework'}
								className="w-full"
								placeholder={t('Balini kiriting')}
							/>

							{!isVocabulary && (
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											onClick={handleAICheck}
											loading={checkHomeworkPending}
											disabled={disabled || checkHomeworkPending}
											size="lg"
											type="button"
											className="gap-2 w-max self-end"
										>
											{checkHomeworkPending ? (
												<>
													<div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
													{t('Tekshirilmoqda...')}
												</>
											) : (
												<>
													<SparklesIcon className="h-4 w-4" />
													{t('AI bilan tekshirish')}
												</>
											)}
										</Button>
									</TooltipTrigger>
									<TooltipContent>
										<p className="text-sm text-white">
											{t(
												"Sun'iy intellekt uyga vazifani tahlil qilib, baho va fikr-mulohaza beradi",
											)}
										</p>
									</TooltipContent>
								</Tooltip>
							)}
						</div>

						{autoTestScore && !isGraded && (
							<p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
								<Calculator className="h-3.5 w-3.5 text-primary" />
								{t('Avtomatik hisoblangan')}:{' '}
								<span className="font-medium text-foreground">
									{autoTestScore.correct}/{autoTestScore.total} {t("to'g'ri")} →{' '}
									{autoTestScore.score}
									{typeof maxScore === 'number' ? ` / ${maxScore}` : ''}
								</span>
								<span className="text-muted-foreground/70">
									{t('— tekshirib, tahrirlashingiz mumkin')}
								</span>
							</p>
						)}

						{aiSuggestedScore !== null && (
							<p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
								<SparklesIcon className="h-3 w-3 text-primary" />
								{t('AI tavsiyasi')}:{' '}
								<span className="font-medium text-foreground">
									{aiSuggestedScore}
									{typeof maxScore === 'number' ? ` / ${maxScore}` : ''}
								</span>
								<span className="text-muted-foreground/70">
									{t('— tekshirib, tahrirlashingiz mumkin')}
								</span>
							</p>
						)}
					</div>

					<FormField
						control={control}
						name={'feedback'}
						render={({ field }) => {
							return (
								<FormItem className="w-full">
									<FormLabel isRequired>{t('Izoh')}</FormLabel>
									<FormControl>
										<MinimalTiptapEditor
											{...field}
											editable={!disabled}
											readOnly={disabled}
											className={cn('h-full min-h-56 w-full rounded-xl', {
												'border-destructive focus-within:border-destructive':
													errors.feedback,
												'cursor-not-allowed opacity-40': disabled,
											})}
											organizationId={userData?.active_org_id}
											editorContentClassName="overflow-auto h-full flex grow"
											placeholder={t('Izohni kiriting')}
											editorClassName="focus:outline-none px-5 py-4 h-full grow"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<div className="flex items-center gap-2">
						<Button onClick={() => navigate(-1)} type="button" variant="outline">
							{t('Bekor qilish')}
						</Button>
						<Button disabled={disabled} type="submit" loading={isPending}>
							{t('Saqlash')}
						</Button>
					</div>
				</form>
			</div>
		</Form>
	);
}
