import { ArrowDown } from 'lucide-react';
import type { FC } from 'react';
import { useEffect, useMemo, useRef } from 'react';
import DOMPurify from 'dompurify';
import { debounce } from '../../lib/utils';

interface Question {
	id: string;
	question_number: number;
	question_config?: {
		correctAnswers?: string[];
	};
}

interface Props {
	group: any;
	questions: Question[];
	answers: Map<string, any>;
	onAnswerChange: (questionId: string, answer: string) => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
}

// Check if this is a Flow Chart Completion question
const FLOW_CHART_TYPES = [
	'READING_FLOW_CHART_COMPLETION',
	'LISTENING_FLOW_CHART_COMPLETION',
];

export const GroupCompletionQuestion: FC<Props> = ({
	group,
	questions,
	answers,
	onAnswerChange,
	disabled = false,
	showCorrectAnswer = false,
}) => {
	const containerRef = useRef<HTMLDivElement>(null);

	// Create debounced handlers for each question
	const debouncedHandlers = useRef<Map<string, (value: string) => void>>(
		new Map(),
	);

	const isFlowChart = FLOW_CHART_TYPES.includes(group.question_type);

	// Replace underscores with input fields, one for each question
	const processedHtml = useMemo(() => {
		let html = group.question_text || '';
		let blankIndex = 0;

		html = html.replace(/_{2,}/g, () => {
			if (blankIndex < questions.length) {
				const question = questions[blankIndex];
				blankIndex++;
				return `<input
					type="text"
					class="inline-input-field"
					data-question-id="${question.id}"
					placeholder="${question.question_number}"
					style="width: 120px; display: inline-block; margin: 0 4px; padding: 0 8px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 14px; text-align: center; font-weight: bold; height: 24px;"
				/>`;
			}
			return '______';
		});

		return html;
	}, [group.question_text, questions]);

	// Process flow chart stages
	const processedStages = useMemo(() => {
		if (!isFlowChart || !group.shared_options) return [];

		return group.shared_options.map((stage: any) => {
			let html = stage.optionText || '';
			let blankIndex = 0;

			html = html.replace(/_{2,}/g, () => {
				const globalBlankIndex =
					group.shared_options
						.slice(0, group.shared_options.indexOf(stage))
						.reduce(
							(acc: number, s: any) =>
								acc + (s.optionText.match(/_{2,}/g) || []).length,
							0,
						) + blankIndex;

				if (globalBlankIndex < questions.length) {
					const question = questions[globalBlankIndex];
					blankIndex++;
					return `<input
						type="text"
						class="inline-input-field"
						data-question-id="${question.id}"
						placeholder="${question.question_number}"
						style="width: 120px; display: inline-block; margin: 0 4px; padding: 0 8px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 14px; text-align: center; font-weight: bold; height: 24px;"
					/>`;
				}
				return '______';
			});

			return {
				key: stage.optionKey,
				html,
			};
		});
	}, [group.shared_options, questions, isFlowChart]);

	// Set up event listeners on initial render
	useEffect(() => {
		const timeout = setTimeout(() => {
			if (containerRef.current) {
				const inputs = containerRef.current.querySelectorAll('.inline-input-field');
				inputs.forEach((input) => {
					const inputElement = input as HTMLInputElement;
					const questionId = inputElement.getAttribute('data-question-id');

					if (!questionId) return;

					const question = questions.find((q) => q.id === questionId);
					if (!question) return;

					let debouncedHandler = debouncedHandlers.current.get(questionId);
					if (!debouncedHandler) {
						debouncedHandler = debounce((value: string) => {
							onAnswerChange(questionId, value);
						}, 500);
						debouncedHandlers.current.set(questionId, debouncedHandler);
					}

					if (!inputElement.oninput) {
						inputElement.oninput = (e) => {
							const target = e.target as HTMLInputElement;
							debouncedHandler!(target.value);
						};
					}

					if (disabled) {
						inputElement.disabled = true;
					}
				});
			}
		}, 0);

		return () => {
			clearTimeout(timeout);
		};
	}, [processedHtml, questions, disabled, onAnswerChange]);

	// Update input values when answers change
	useEffect(() => {
		if (containerRef.current) {
			const inputs = containerRef.current.querySelectorAll('.inline-input-field');
			inputs.forEach((input) => {
				const inputElement = input as HTMLInputElement;
				const questionId = inputElement.getAttribute('data-question-id');

				if (!questionId) return;

				const question = questions.find((q) => q.id === questionId);
				if (!question) return;

				const studentAnswer = answers.get(questionId);
				const answerValue =
					studentAnswer?.answer_data?.answer || studentAnswer?.answer || '';

				if (
					document.activeElement !== inputElement &&
					inputElement.value !== answerValue
				) {
					inputElement.value = answerValue;
				}

				if (showCorrectAnswer) {
					const correctAnswers = question.question_config?.correctAnswers || [];
					const isCorrect =
						answerValue &&
						correctAnswers.some(
							(ca: string) =>
								ca.toLowerCase().trim() === answerValue?.toLowerCase().trim(),
						);
					const isWrong = answerValue && !isCorrect;
					const isUnanswered = !answerValue || answerValue.trim() === '';

					const nextSibling = inputElement.nextSibling;
					if (
						nextSibling &&
						(nextSibling as HTMLElement).classList?.contains(
							'correct-answer-indicator',
						)
					) {
						nextSibling.remove();
					}

					if (isCorrect) {
						inputElement.style.borderColor = '#22c55e';
						inputElement.style.backgroundColor = '#f0fdf4';

						const indicator = document.createElement('span');
						indicator.className = 'correct-answer-indicator';
						indicator.style.cssText =
							'margin-left: 8px; color: #16a34a; font-weight: bold; font-size: 1.125rem;';
						indicator.textContent = '✓';
						inputElement.insertAdjacentElement('afterend', indicator);
					} else if (isWrong) {
						inputElement.style.borderColor = '#ef4444';
						inputElement.style.backgroundColor = '#fef2f2';

						const correctAnswerText = correctAnswers.join(' / ');
						const indicator = document.createElement('span');
						indicator.className = 'correct-answer-indicator';
						indicator.style.cssText = 'margin-left: 8px;';
						indicator.innerHTML = DOMPurify.sanitize(`<span style="color: #ef4444; font-weight: bold; font-size: 1.125rem; margin-right: 4px;">✗</span><span style="color: #16a34a; font-weight: 600; font-size: 0.875rem;">✓ ${correctAnswerText}</span>`);
						inputElement.insertAdjacentElement('afterend', indicator);
					} else if (isUnanswered && correctAnswers.length > 0) {
						inputElement.style.borderColor = '#3b82f6';
						inputElement.style.backgroundColor = '#eff6ff';

						const correctAnswerText = correctAnswers.join(' / ');
						const indicator = document.createElement('span');
						indicator.className = 'correct-answer-indicator';
						indicator.style.cssText = 'margin-left: 8px;';
						indicator.innerHTML = DOMPurify.sanitize(`<span style="color: #3b82f6; font-weight: 600; font-size: 0.875rem;">✓ ${correctAnswerText}</span>`);
						inputElement.insertAdjacentElement('afterend', indicator);
					} else {
						inputElement.style.borderColor = '#d1d5db';
						inputElement.style.backgroundColor = '';
					}
				}
			});
		}
	}, [answers, questions, showCorrectAnswer]);

	return (
		<div>
			<style>{`
				.student-completion-container table {
					width: 100% !important;
				}
				.student-completion-container {
					line-height: 2 !important;
				}
				.student-completion-container p,
				.student-completion-container li {
					line-height: 2 !important;
				}
				.student-completion-container ul,
				.student-completion-container ol {
					padding-left: 1rem !important;
					margin-left: 0 !important;
				}
				.inline-input-field {
					white-space: normal !important;
					vertical-align: middle !important;
				}
				.correct-answer-indicator {
					display: inline-block !important;
					white-space: nowrap !important;
					vertical-align: middle !important;
				}
			`}</style>
			{/* Question range header */}
			<div className="font-bold text-lg">
				Questions {group.question_number_start}-{group.question_number_end}
			</div>

			{/* Group instruction */}
			{group.instruction && (
				<div
					className="prose prose-sm italic dark:prose-invert"
					dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(group.instruction) }}
				/>
			)}

			{/* Flow Chart Stages */}
			{isFlowChart ? (
				<div ref={containerRef} className="space-y-2">
					{processedStages.map(
						(stage: { key: string; html: string }, index: number) => (
							<div key={stage.key}>
								<div className="rounded-sm border-2 border-gray-600 bg-white p-4">
									<div
										className="prose prose-sm max-w-none text-foreground dark:prose-invert"
										dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(stage.html) }}
									/>
								</div>
								{index < processedStages.length - 1 && (
									<div className="flex justify-center py-3">
										<div className="flex flex-col items-center">
											<ArrowDown className="h-8 w-8" strokeWidth={3} />
										</div>
									</div>
								)}
							</div>
						),
					)}
				</div>
			) : (
				<div className="minimal-tiptap-editor">
					<div
						ref={containerRef}
						className="tiptap ProseMirror py-4 [&_p.text-node:empty]:min-h-[1.5em] student-completion-container"
						dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(processedHtml) }}
					/>
				</div>
			)}
		</div>
	);
};
