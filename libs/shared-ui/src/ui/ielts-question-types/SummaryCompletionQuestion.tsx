import type { FC } from 'react';
import { useMemo, useRef } from 'react';
import DOMPurify from 'dompurify';
import { debounce } from '../../lib/utils';

interface Props {
	question: any;
	answer: string | null;
	onAnswerChange: (answer: string) => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
}

export const SummaryCompletionQuestion: FC<Props> = ({
	question,
	answer,
	onAnswerChange,
	disabled = false,
	showCorrectAnswer = false,
}) => {
	const containerRef = useRef<HTMLDivElement>(null);

	// Create debounced handler
	const debouncedOnChange = useRef(debounce(onAnswerChange, 500));
	const correctAnswers = question.question_config?.correctAnswers || [];
	const isCorrect =
		showCorrectAnswer &&
		correctAnswers.some(
			(ca: string) => ca.toLowerCase().trim() === answer?.toLowerCase().trim(),
		);
	const isWrong = showCorrectAnswer && answer && !isCorrect;

	// Replace underscores with input fields in the HTML
	const processedHtml = useMemo(() => {
		let html = question.question_text || '';

		// Replace underscores (2 or more) with input placeholder
		html = html.replace(
			/_{2,}/g,
			`<input
			type="text"
			class="inline-input-field"
			placeholder="${question.question_number}"
			style="width: 120px; display: inline-block; margin: 0 4px; padding: 2px 8px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 14px; text-align: center; font-weight: bold;"
		/>`,
		);

		return html;
	}, [question.question_text, question.question_number]);

	// Set up event listeners on initial render
	useMemo(() => {
		setTimeout(() => {
			if (containerRef.current) {
				const inputs = containerRef.current.querySelectorAll('.inline-input-field');
				inputs.forEach((input) => {
					const inputElement = input as HTMLInputElement;

					// Add debounced change handler (only if not already added)
					if (!inputElement.oninput) {
						inputElement.oninput = (e) => {
							const target = e.target as HTMLInputElement;
							debouncedOnChange.current(target.value);
						};
					}

					// Disable if needed
					if (disabled) {
						inputElement.disabled = true;
					}
				});
			}
		}, 0);
	}, [processedHtml, disabled]);

	// Update input values when answer changes
	useMemo(() => {
		if (containerRef.current) {
			const inputs = containerRef.current.querySelectorAll('.inline-input-field');
			inputs.forEach((input) => {
				const inputElement = input as HTMLInputElement;

				// Only update if not focused and value is different
				if (
					document.activeElement !== inputElement &&
					inputElement.value !== (answer || '')
				) {
					inputElement.value = answer || '';
				}

				// Remove existing indicators
				const parent = inputElement.parentElement;
				if (parent) {
					const existingIndicator = parent.querySelector('.answer-indicator');
					if (existingIndicator) {
						existingIndicator.remove();
					}
				}

				// Apply validation styling and add indicators
				if (isCorrect) {
					inputElement.style.borderColor = '#22c55e';
					inputElement.style.backgroundColor = '#f0fdf4';

					const indicator = document.createElement('span');
					indicator.className = 'answer-indicator';
					indicator.style.cssText =
						'margin-left: 8px; color: #16a34a; font-weight: bold; font-size: 1.125rem;';
					indicator.textContent = '✓';
					inputElement.insertAdjacentElement('afterend', indicator);
				} else if (isWrong) {
					inputElement.style.borderColor = '#ef4444';
					inputElement.style.backgroundColor = '#fef2f2';

					const indicator = document.createElement('span');
					indicator.className = 'answer-indicator';
					indicator.style.cssText =
						'margin-left: 8px; display: inline-flex; align-items: center; gap: 8px;';
					const sanitized = DOMPurify.sanitize(correctAnswers.join(' / '));
					indicator.textContent = '';
					const wrongSpan = document.createElement('span');
					wrongSpan.style.cssText = 'color: #ef4444; font-weight: bold; font-size: 1.125rem;';
					wrongSpan.textContent = '✗';
					const correctSpan = document.createElement('span');
					correctSpan.style.cssText = 'color: #16a34a; font-weight: 600; font-size: 0.875rem;';
					correctSpan.textContent = `✓ ${sanitized}`;
					indicator.append(wrongSpan, correctSpan);
					inputElement.insertAdjacentElement('afterend', indicator);
				} else {
					inputElement.style.borderColor = '#d1d5db';
					inputElement.style.backgroundColor = '';
				}
			});
		}
	}, [answer, isCorrect, isWrong, correctAnswers]);

	return (
		<div className="space-y-2">
			<div className="flex items-start gap-2">
				<span className="font-bold text-base shrink-0">
					{question.question_number}
				</span>
				<div
					ref={containerRef}
					className="flex-1 prose prose-sm text-foreground dark:prose-invert"
					dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(processedHtml) }}
				/>
			</div>
		</div>
	);
};
