import { Checkbox } from '../../ui/checkbox';
import type { FC } from 'react';
import DOMPurify from 'dompurify';

interface Props {
	question: any;
	answer: string | string[] | null;
	onAnswerChange: (answer: string | string[]) => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
	isMultiSelect?: boolean;
}

export const MultipleChoiceQuestion: FC<Props> = ({
	question,
	answer,
	onAnswerChange,
	disabled = false,
	showCorrectAnswer = false,
	isMultiSelect = false,
}) => {
	const options = question.question_config?.options || [];

	const handleSingleChange = (value: string) => {
		onAnswerChange(value);
	};

	const handleMultiChange = (optionKey: string, checked: boolean) => {
		const currentAnswers = Array.isArray(answer) ? answer : [];
		const newAnswers = checked
			? [...currentAnswers, optionKey]
			: currentAnswers.filter((key) => key !== optionKey);
		onAnswerChange(newAnswers);
	};

	return (
		<div className="mb-3 p-1 rounded group/option">
			{/* Question header */}
			<div className="flex gap-2 items-start">
				<span className="font-bold" id={`question-${question.question_number}`}>
					{question.question_number}
				</span>
				<div
					className="flex-1"
					dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(question.question_text) }}
				/>
				<button
					className="ml-auto opacity-0 group-hover/option:opacity-100"
					type="button"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="24"
						height="24"
						viewBox="0 0 24 24"
						strokeWidth="1"
						className="stroke-gray-800 fill-white hover:stroke-primary"
					>
						<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path>
					</svg>
				</button>
			</div>

			{/* Options */}
			<div className="flex flex-col mt-4">
				{options.map((option: any) => {
					const isSelected = isMultiSelect
						? (Array.isArray(answer) ? answer : []).includes(option.key)
						: answer === option.key;
					const isCorrectOption = option.isCorrect === true;

					// Determine styling based on correctness
					let optionStyle = 'bg-transparent hover:bg-[rgba(0,0,0,0.05)]';
					let indicatorIcon = null;

					if (showCorrectAnswer) {
						if (isCorrectOption && isSelected) {
							// Correct answer and user selected it
							optionStyle = 'bg-green-50 border-2 border-green-500';
							indicatorIcon = (
								<span className="ml-auto text-green-600 font-bold px-2">✓</span>
							);
						} else if (isCorrectOption && !isSelected) {
							// Correct answer but user didn't select it
							optionStyle = 'bg-green-50 border-2 border-green-300';
							indicatorIcon = (
								<span className="ml-auto text-green-600 font-bold px-2">✓</span>
							);
						} else if (!isCorrectOption && isSelected) {
							// Wrong answer and user selected it
							optionStyle = 'bg-red-50 border-2 border-red-500';
							indicatorIcon = (
								<span className="ml-auto text-red-600 font-bold px-2">✗</span>
							);
						}
					}

					return (
						<div key={option.key} className="flex items-center gap-2">
							<label
								htmlFor={`terms-${option.key}${question.id}`}
								className={`peer-disabled:cursor-not-allowed peer-disabled:opacity-70 font-normal w-full pl-3 flex items-center transition-all duration-200 py-3 cursor-pointer text-base rounded ${optionStyle}`}
							>
								<Checkbox
									id={`terms-${option.key}${question.id}`}
									checked={isSelected}
									onCheckedChange={(checked) => {
										if (isMultiSelect) {
											handleMultiChange(option.key, checked as boolean);
										} else {
											handleSingleChange(option.key);
										}
									}}
									disabled={disabled}
									className="h-4 w-4 shrink-0"
								/>
								<span
									className="ml-2 flex-1"
									dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(option.text) }}
								/>
								{indicatorIcon}
							</label>
						</div>
					);
				})}
			</div>
		</div>
	);
};
