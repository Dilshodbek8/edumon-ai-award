import type { TestSectionEntity } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import { CheckCircle } from 'lucide-react';

interface TestNavigationFooterProps {
	sections: TestSectionEntity[];
	currentSectionIndex: number;
	/** Use activeQuestionId for scroll-based navigation (reading/listening), or currentQuestionIndex for index-based (writing/speaking) */
	activeQuestionId?: string;
	currentQuestionIndex?: number;
	studentAnswersMap: Map<string, any>;
	onSectionClick: (sectionIndex: number) => void;
	onQuestionClick: (
		questionId: string,
		sectionIndex: number,
		questionIndex: number,
	) => void;
	onSubmitClick: () => void;
	isAnswerValid: (answer: any) => boolean;
	/** Color theme for active states - defaults to 'blue' */
	accentColor?: 'blue' | 'green' | 'purple' | 'orange';
}

export function TestNavigationFooter({
	sections,
	currentSectionIndex,
	activeQuestionId,
	currentQuestionIndex = 0,
	studentAnswersMap,
	onSectionClick,
	onQuestionClick,
	onSubmitClick,
	isAnswerValid,
	accentColor = 'blue',
}: TestNavigationFooterProps) {
	const colorClasses = {
		blue: {
			activeOutline: 'active:outline-blue-400',
			border: '!border-blue-600 ring-2 ring-blue-600',
			answered: 'bg-blue-600',
		},
		green: {
			activeOutline: 'active:outline-green-400',
			border: '!border-green-600 ring-2 ring-green-600',
			answered: 'bg-green-600',
		},
		purple: {
			activeOutline: 'active:outline-purple-400',
			border: '!border-purple-600 ring-2 ring-purple-600',
			answered: 'bg-purple-600',
		},
		orange: {
			activeOutline: 'active:outline-orange-400',
			border: '!border-orange-600 ring-2 ring-orange-600',
			answered: 'bg-orange-600',
		},
	};

	const colors = colorClasses[accentColor];

	return (
		<div className="fixed bottom-0 left-0 right-0 border-t bg-white border-gray-200 z-20">
			<div className="flex text-xs sm:text-sm">
				{sections.map((section, idx) => {
					const sectionQuestions =
						section.question_groups?.flatMap((g) => g.questions || []) || [];
					const answeredInSection = sectionQuestions.filter((q) => {
						const answer = studentAnswersMap.get(q.id);
						return isAnswerValid(answer);
					}).length;
					const isActive = currentSectionIndex === idx;

					return (
						<button
							key={section.id}
							type="button"
							onClick={() => onSectionClick(idx)}
							className={cn(
								'flex items-center justify-center outline-2 flex-1 gap-1 sm:gap-3 px-1 cursor-pointer min-w-0 overflow-hidden',
								colors.activeOutline,
								isActive
									? 'bg-[rgba(0,0,0,0.05)]'
									: 'bg-[rgba(0,0,0,0)] hover:bg-[rgba(0,0,0,0.05)]',
							)}
						>
							<b className="text-nowrap shrink-0 text-xs sm:text-sm">
								Part {section.part_number}
							</b>
							{isActive ? (
								<div className="flex gap-0.5 sm:gap-1 max-w-full min-w-0 pe-1 sm:pe-2 py-2 sm:py-4 overscroll-x-contain overflow-x-auto [scrollbar-width:thin]">
									{sectionQuestions.map((q, qIdx) => {
										const answer = studentAnswersMap.get(q.id);
										const isAnswered = isAnswerValid(answer);
										// Use activeQuestionId if provided, otherwise fall back to currentQuestionIndex
										const isCurrent = activeQuestionId
											? activeQuestionId === q.id
											: currentQuestionIndex === qIdx;

										return (
											<button
												key={q.id}
												type="button"
												onClick={(e) => {
													e.stopPropagation();
													onQuestionClick(q.id, idx, qIdx);
												}}
												className={cn(
													'relative transition-all rounded-sm text-xs sm:text-sm border px-1 sm:px-1.5 py-0.5 sm:py-1 min-w-5 sm:min-w-7 h-5 sm:h-7 shrink-0 flex items-center justify-center bg-white border-gray-200',
													isCurrent && colors.border,
												)}
											>
												<div
													className={cn(
														'absolute -top-1.5 sm:-top-2 left-0 right-0 h-[2px] sm:h-[3px] rounded-full transition-all',
														isAnswered ? colors.answered : 'bg-gray-300',
													)}
												/>
												{q.question_number}
											</button>
										);
									})}
								</div>
							) : (
								<span className="text-gray-500 text-xs sm:text-sm">
									{answeredInSection} of {sectionQuestions.length}
								</span>
							)}
						</button>
					);
				})}
				<button
					type="button"
					onClick={onSubmitClick}
					className="w-12 sm:w-20 flex items-center justify-center group transition-colors bg-gray-100 text-foreground border-border hover:bg-gray-200"
					title="Submit test"
				>
					<CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-black" />
				</button>
			</div>
		</div>
	);
}
