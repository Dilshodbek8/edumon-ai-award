import { Checkbox } from '../../ui/checkbox';
import type { FC } from 'react';
import DOMPurify from 'dompurify';

interface Props {
	questionGroup: any;
	parentQuestion: any;
	linkedQuestions: any[];
	answer: string[] | null;
	onAnswerChange: (answer: string[]) => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
}

export const SharedMultipleChoiceQuestion: FC<Props> = ({
	questionGroup,
	parentQuestion,
	linkedQuestions,
	answer,
	onAnswerChange,
	disabled = false,
	showCorrectAnswer = false,
}) => {
	// Get options from the parent question's question_config.options (backend format)
	const sharedOptions = parentQuestion?.question_config?.options || [];
	const questionText =
		parentQuestion?.question_text || questionGroup.question_text;

	// Calculate question number range (e.g., "20-21" or "22-23")
	const allQuestions = [parentQuestion, ...linkedQuestions].filter(Boolean);
	const questionNumbers = allQuestions
		.map((q) => q.question_number)
		.sort((a, b) => a - b);
	const questionNumberRange =
		questionNumbers.length > 1
			? `${questionNumbers[0]}-${questionNumbers[questionNumbers.length - 1]}`
			: `${questionNumbers[0]}`;

	// Calculate max selections based on number of questions
	const maxSelections = allQuestions.length;

	const handleChange = (optionKey: string, checked: boolean) => {
		const currentAnswers = Array.isArray(answer) ? answer : [];

		if (checked) {
			// Only allow selection if we haven't reached the max
			if (currentAnswers.length >= maxSelections) {
				return;
			}
			onAnswerChange([...currentAnswers, optionKey]);
		} else {
			onAnswerChange(currentAnswers.filter((key) => key !== optionKey));
		}
	};

	return (
		<div className="mb-3 p-1 rounded group/option">
			{/* Question Header */}
			<div className="flex gap-2 items-start">
				<div
					className="flex-1"
					dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(questionText) }}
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

			{/* Shared Options */}
			<div className="flex flex-col mt-4">
				{sharedOptions.map((option: any, index: number) => {
					const optionKey = option.key;
					const isSelected = (Array.isArray(answer) ? answer : []).includes(
						optionKey,
					);
					const currentAnswers = Array.isArray(answer) ? answer : [];
					const isMaxReached = currentAnswers.length >= maxSelections;
					const isDisabled = disabled || (isMaxReached && !isSelected);

					const isCorrectOption = option.isCorrect === true;

					let optionStyle = 'bg-transparent hover:bg-[rgba(0,0,0,0.05)]';
					let indicatorIcon = null;

					if (showCorrectAnswer) {
						if (isCorrectOption && isSelected) {
							optionStyle = 'bg-green-50 border-2 border-green-500';
							indicatorIcon = (
								<span className="ml-auto text-green-600 font-bold px-2">✓</span>
							);
						} else if (isCorrectOption && !isSelected) {
							optionStyle = 'bg-green-50 border-2 border-green-300';
							indicatorIcon = (
								<span className="ml-auto text-green-600 font-bold px-2">✓</span>
							);
						} else if (!isCorrectOption && isSelected) {
							optionStyle = 'bg-red-50 border-2 border-red-500';
							indicatorIcon = (
								<span className="ml-auto text-red-600 font-bold px-2">✗</span>
							);
						}
					}

					return (
						<div key={option.key || index} className="flex items-center gap-2">
							<label
								htmlFor={`question-${parentQuestion.id}-option-${option.key}`}
								className={`peer-disabled:cursor-not-allowed peer-disabled:opacity-70 font-normal w-full pl-3 flex items-center transition-all duration-200 py-3 cursor-pointer text-base rounded ${optionStyle}`}
							>
								<Checkbox
									id={`question-${parentQuestion.id}-option-${option.key}`}
									checked={isSelected}
									onCheckedChange={(checked) =>
										handleChange(optionKey, checked as boolean)
									}
									disabled={isDisabled}
									className="h-4 w-4 shrink-0"
								/>
								<span
									className="ml-2 flex-1"
									dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(option.text || '') }}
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
