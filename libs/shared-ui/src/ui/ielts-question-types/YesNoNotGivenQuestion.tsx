import { RadioGroup, RadioGroupItem } from '../../ui/radio-group';
import type { FC } from 'react';
import DOMPurify from 'dompurify';

interface Props {
	question: any;
	answer: string | null;
	onAnswerChange: (answer: string) => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
}

export const YesNoNotGivenQuestion: FC<Props> = ({
	question,
	answer,
	onAnswerChange,
	disabled = false,
	showCorrectAnswer = false,
}) => {
	const correctAnswer = question.question_config?.correctAnswer;

	const options = [
		{ value: 'YES', label: 'YES' },
		{ value: 'NO', label: 'NO' },
		{ value: 'NOT GIVEN', label: 'NOT GIVEN' },
	];

	return (
		<div className="space-y-4">
			<div className="flex items-start gap-2">
				<span className="font-bold text-base shrink-0">
					{question.question_number}
				</span>
				<div
					className="prose prose-sm flex-1 text-foreground dark:prose-invert"
					dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(question.question_text) }}
				/>
			</div>

			<RadioGroup
				value={answer || ''}
				onValueChange={onAnswerChange}
				disabled={disabled}
				className="ml-6 space-y-3"
			>
				{options.map((option) => {
					const isSelected = answer === option.value;
					const isCorrectOption = option.value === correctAnswer;

					// Determine styling based on correctness
					let containerStyle = '';
					let indicatorIcon = null;

					if (showCorrectAnswer) {
						if (isCorrectOption && isSelected) {
							containerStyle =
								'bg-green-50 border-2 border-green-500 rounded px-3 py-2';
							indicatorIcon = <span className="text-green-600 font-bold">✓</span>;
						} else if (isCorrectOption && !isSelected) {
							containerStyle =
								'bg-green-50 border-2 border-green-300 rounded px-3 py-2';
							indicatorIcon = <span className="text-green-600 font-bold">✓</span>;
						} else if (!isCorrectOption && isSelected) {
							containerStyle = 'bg-red-50 border-2 border-red-500 rounded px-3 py-2';
							indicatorIcon = <span className="text-red-600 font-bold">✗</span>;
						}
					}

					return (
						<div
							key={option.value}
							className={`flex items-center space-x-3 transition-all duration-200 ${containerStyle}`}
						>
							<RadioGroupItem
								value={option.value}
								id={`${question.id}-${option.value}`}
							/>
							<label
								htmlFor={`${question.id}-${option.value}`}
								className="flex-1 cursor-pointer text-sm"
							>
								{option.label}
							</label>
							{indicatorIcon}
						</div>
					);
				})}
			</RadioGroup>
		</div>
	);
};
