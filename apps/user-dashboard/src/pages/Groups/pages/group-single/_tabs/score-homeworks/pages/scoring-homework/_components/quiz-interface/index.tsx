import DOMPurify from 'dompurify';
import { ArrowLeft, ArrowRight, BookMarkedIcon, Check, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type {
	StudentAnswerWithQuestionDto,
	ChoiceQuestionConfig,
	StudentHomeworkTestQuestionDto,
} from '@esm-front/shared';

import { Button, Card, cn, EmptyPlaceholder } from '@esm-front/shared-ui';
import { QuickNavigation } from './quick-navigation';
import { FillInBlankDisplay } from './FillInBlankDisplay';
import { evaluateQuestion } from '../../utils/find-test-answers-stat';
import { DISPLAY_FONT } from './_ui';

interface Props {
	studentAnswers: StudentAnswerWithQuestionDto[];
}

const QUESTIONS_PER_PAGE = 4;

export function QuizInterface({ studentAnswers }: Props) {
	const { t } = useTranslation();

	const testQuestions = studentAnswers
		.map((a) => a.test_question)
		.filter((q) => q !== undefined) as StudentHomeworkTestQuestionDto[];
	const questionRefs = useRef<(HTMLDivElement | null)[]>([]);

	const totalQuestions = testQuestions.length;
	const totalPages = Math.ceil(totalQuestions / QUESTIONS_PER_PAGE);
	const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);
	const [currentPage, setCurrentPage] = useState(0);

	const startIndex = currentPage * QUESTIONS_PER_PAGE;
	const currentQuestions = testQuestions.slice(
		startIndex,
		startIndex + QUESTIONS_PER_PAGE,
	);

	const goToPreviousPage = () => setCurrentPage((prev) => Math.max(0, prev - 1));

	const goToQuestion = (questionNumber: number) => {
		const page = Math.floor((questionNumber - 1) / QUESTIONS_PER_PAGE);
		setCurrentPage(page);
		const questionIndex = questionNumber - 1;
		questionRefs.current[questionIndex]?.scrollIntoView({
			behavior: 'smooth',
			block: 'center',
		});
		setActiveCardIndex(questionNumber - 1);
	};

	const goToNextPage = () =>
		setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1));

	if (studentAnswers?.length === 0) {
		return (
			<EmptyPlaceholder>
				<EmptyPlaceholder.Icon icon={<BookMarkedIcon />} />
				<EmptyPlaceholder.Title>
					{t('Talaba javoblari mavjud emas')}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t('Talaba hali hech qanday testlarga javob bermagan')}
				</EmptyPlaceholder.Description>
			</EmptyPlaceholder>
		);
	}

	return (
		<div className="flex flex-col items-start gap-4 lg:flex-row">
			<QuickNavigation
				goToQuestion={goToQuestion}
				questions={testQuestions}
				studentAnswers={studentAnswers}
				totalQuestions={totalQuestions}
			/>

			<div className="flex w-full flex-col gap-3">
				{currentQuestions?.map((question, index) => {
					const globalIndex = startIndex + index;
					const questionType = (question as { question_type?: string })
						.question_type;
					const isFill = questionType === 'FILL_IN_BLANK';
					const evaluation = evaluateQuestion(question, studentAnswers);
					const correct = evaluation.isCorrect;
					const options =
						(question?.question_config as ChoiceQuestionConfig)?.options || [];
					const chosenKeys = new Set(evaluation.studentAnswerIds);
					const isActive = activeCardIndex === globalIndex;

					return (
						<Card
							key={question?.id}
							ref={(el) => (questionRefs.current[globalIndex] = el)}
							className={cn(
								'overflow-hidden border-border/70 transition-shadow duration-300',
								isActive
									? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
									: 'hover:shadow-md',
							)}
						>
							{/* Question header: serif index + text + verdict */}
							<div className="flex items-start gap-3 border-b border-border/60 p-4 sm:gap-4 sm:p-5">
								<span
									style={{ fontFamily: DISPLAY_FONT }}
									className={cn(
										'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-semibold ring-1 ring-inset',
										correct
											? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400'
											: 'bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:text-rose-400',
									)}
								>
									{globalIndex + 1}
								</span>
								<div className="min-w-0 flex-1 pt-1">
									{isFill ? (
										<span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
											{t("Bo'sh joyni to'ldirish")}
										</span>
									) : (
										question?.question_text && (
											<h3
												className="text-base font-medium leading-snug lg:text-lg"
												dangerouslySetInnerHTML={{
													__html: DOMPurify.sanitize(question.question_text),
												}}
											/>
										)
									)}
								</div>
								<span
									className={cn(
										'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
										correct
											? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
											: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
									)}
								>
									{correct ? (
										<Check className="h-3.5 w-3.5" />
									) : (
										<X className="h-3.5 w-3.5" />
									)}
									<span className="hidden sm:inline">
										{correct ? t("To'g'ri") : t("Noto'g'ri")}
									</span>
								</span>
							</div>

							{/* Body */}
							<div className="p-4 sm:p-5">
								{isFill ? (
									<FillInBlankDisplay
										question={question}
										studentBlankAnswers={evaluation.studentBlankAnswers || []}
										correctBlankAnswers={evaluation.correctBlankAnswers || []}
									/>
								) : (
									<div className="space-y-2">
										{options.map((option) => {
											const isCorrectOpt = !!option?.isCorrect;
											const chosen = chosenKeys.has(option.key);
											// Three states: correct answer, student's wrong pick, neutral.
											const tone = isCorrectOpt ? 'correct' : chosen ? 'wrong' : 'neutral';
											return (
												<div
													key={option.key}
													className={cn(
														'flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors',
														tone === 'correct' &&
															'border-emerald-500/40 bg-emerald-500/[0.06]',
														tone === 'wrong' && 'border-rose-500/40 bg-rose-500/[0.06]',
														tone === 'neutral' && 'border-border/60',
													)}
												>
													<span
														className={cn(
															'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
															tone === 'correct' && 'bg-emerald-500 text-white',
															tone === 'wrong' && 'bg-rose-500 text-white',
															tone === 'neutral' && 'bg-muted text-muted-foreground',
														)}
													>
														{tone === 'correct' ? (
															<Check className="h-4 w-4" />
														) : tone === 'wrong' ? (
															<X className="h-4 w-4" />
														) : (
															option.key
														)}
													</span>
													<div
														className="flex-1 text-sm leading-snug"
														dangerouslySetInnerHTML={{
															__html: DOMPurify.sanitize(option?.text ?? ''),
														}}
													/>
													{chosen && (
														<span
															className={cn(
																'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
																isCorrectOpt
																	? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
																	: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
															)}
														>
															{t('Talaba tanlovi')}
														</span>
													)}
													{!chosen && isCorrectOpt && (
														<span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
															{t("To'g'ri javob")}
														</span>
													)}
												</div>
											);
										})}
									</div>
								)}
							</div>
						</Card>
					);
				})}

				{totalPages > 1 && (
					<div className="mt-2 flex items-center justify-between">
						<Button
							variant="outline"
							type="button"
							onClick={goToPreviousPage}
							disabled={currentPage === 0}
							className="gap-2"
						>
							<ArrowLeft className="h-4 w-4" />
							{t('Oldingi')}
						</Button>
						<div className="self-center text-sm text-muted-foreground">
							{t('Page')} {currentPage + 1} {t('of')} {totalPages}
						</div>
						<Button
							type="button"
							onClick={goToNextPage}
							disabled={currentPage === totalPages - 1}
							className="gap-2"
						>
							{t('Next')}
							<ArrowRight className="h-4 w-4" />
						</Button>
					</div>
				)}
			</div>
		</div>
	);
}
