import { cn, Label, RadioGroup, RadioGroupItem } from '@esm-front/shared-ui';
import type {
	StudentHomeworkTestQuestionDto,
	ChoiceQuestionConfig,
} from '@esm-front/shared';
import DOMPurify from 'dompurify';

type MultipleChoiceQuestionProps = {
	question: StudentHomeworkTestQuestionDto;
	selectedAnswer: string;
	onAnswerChange: (answerId: string) => void;
};

export function MultipleChoiceQuestion({
	question,
	selectedAnswer,
	onAnswerChange,
}: MultipleChoiceQuestionProps) {
	return (
		<>
			{/* Question text */}
			<h3
				className="mb-4 font-medium lg:text-lg text-base"
				dangerouslySetInnerHTML={{
					__html: DOMPurify.sanitize(question.question_text),
				}}
			/>

			{/* Answer options */}
			<RadioGroup
				value={selectedAnswer}
				onValueChange={onAnswerChange}
				className="space-y-3"
			>
				{((question.question_config as ChoiceQuestionConfig)?.options || []).map(
					(option) => (
						<div
							key={option.key}
							className={cn(
								'flex items-center space-x-3 rounded-md border p-4 transition-colors',
								selectedAnswer === option.key && 'border-primary bg-primary/5',
							)}
						>
							<RadioGroupItem
								value={option.key}
								id={`q${question.id}-${option.key}`}
							/>
							<Label
								htmlFor={`q${question.id}-${option.key}`}
								className="flex-grow cursor-pointer"
							>
								<div
									dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(option.text) }}
								/>
							</Label>
						</div>
					),
				)}
			</RadioGroup>
		</>
	);
}
