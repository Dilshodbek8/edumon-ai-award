import type { FC } from 'react';
import DOMPurify from 'dompurify';

interface Props {
	question: any;
	answer: string | null;
	onAnswerChange: (answer: string) => void;
	sharedOptions: Array<{ optionKey: string; optionText: string }>;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
}

export const MatchingInformationQuestion: FC<Props> = ({
	question,
	answer,
	onAnswerChange,
	sharedOptions,
	disabled = false,
	showCorrectAnswer = false,
}) => {
	const correctAnswer = question.question_config?.correctAnswer;

	return (
		<>
			{/* Question text cell */}
			<td className="border-t border-black/70">
				<div className="flex gap-3 items-start px-2 min-h-14">
					<b>{question.question_number}.</b>
					<span dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(question.question_text) }} />
				</div>
			</td>

			{/* Radio button cells for each option */}
			{sharedOptions.map((option, index) => {
				const isThisCorrect =
					showCorrectAnswer && option.optionKey === correctAnswer;
				const isThisWrong =
					showCorrectAnswer &&
					option.optionKey === answer &&
					answer !== correctAnswer;
				const isSelected = answer === option.optionKey;

				return (
					<td
						key={option.optionKey}
						className={`relative border-l min-w-14 border-t border-black/70 ${
							index === 0 ? 'border-l-2 border-black' : 'border-l border-black/70'
						}`}
					>
						<label
							htmlFor={`input-${option.optionKey}-${question.question_number}`}
							className={`absolute inset-0 flex items-center justify-center cursor-pointer ${
								isThisCorrect
									? 'bg-green-50 dark:bg-green-950/20'
									: isThisWrong
										? 'bg-red-50 dark:bg-red-950/20'
										: 'bg-transparent'
							}`}
						>
							<input
								type="radio"
								id={`input-${option.optionKey}-${question.question_number}`}
								name={`input-${question.question_number}`}
								className="sr-only"
								aria-checked={isSelected}
								aria-label={`Question ${question.question_number} option ${option.optionKey}`}
								value={option.optionKey}
								checked={isSelected}
								onChange={(e) => onAnswerChange(e.target.value)}
								disabled={disabled}
							/>
							<div className="mx-auto mb-2 w-4 h-4 rounded-full border flex items-center justify-center border-gray-300">
								<div
									className={`w-2 h-2 rounded-full ${
										isSelected
											? isThisCorrect
												? 'bg-green-500'
												: isThisWrong
													? 'bg-red-500'
													: 'bg-primary'
											: 'bg-transparent'
									}`}
								/>
							</div>
							{showCorrectAnswer && (isThisCorrect || isThisWrong) && (
								<div className="text-sm">{isThisCorrect ? '✓' : '✗'}</div>
							)}
						</label>
					</td>
				);
			})}
		</>
	);
};
