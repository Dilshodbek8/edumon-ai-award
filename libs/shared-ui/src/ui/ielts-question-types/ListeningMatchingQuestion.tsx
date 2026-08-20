import {
	DndContext,
	type DragEndEvent,
	DragOverlay,
	type DragStartEvent,
	PointerSensor,
	useDraggable,
	useDroppable,
	useSensor,
	useSensors,
} from '@dnd-kit/core';
import { cn } from '../../lib/utils';
import { Button } from '../../ui/button';
import type { FC } from 'react';
import { useState } from 'react';
import DOMPurify from 'dompurify';

interface Props {
	questions: any[];
	answers: Map<string, any>;
	onAnswerChange: (questionId: string, answer: string) => void;
	sharedOptions: Array<{ optionKey: string; optionText: string }>;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
}

interface DraggableOptionProps {
	option: { optionKey: string; optionText: string };
	disabled?: boolean;
}

const DraggableOption: FC<DraggableOptionProps> = ({ option, disabled }) => {
	const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
		id: option.optionKey,
		disabled,
	});

	return (
		<Button
			ref={setNodeRef}
			{...listeners}
			{...attributes}
			variant="outline"
			size="sm"
			className={cn('cursor-move', isDragging && 'opacity-50')}
			style={{ opacity: isDragging ? 0.5 : 1 }}
			disabled={disabled}
		>
			{option.optionText}
		</Button>
	);
};

interface DropZoneProps {
	questionId: string;
	questionNumber: number;
	selectedOption: { optionKey: string; optionText: string } | null;
	isCorrect?: boolean;
	isWrong?: boolean;
	disabled?: boolean;
	onRemove: (questionId: string) => void;
}

const DropZone: FC<DropZoneProps> = ({
	questionId,
	questionNumber,
	selectedOption,
	isCorrect,
	isWrong,
	disabled,
	onRemove,
}) => {
	const { setNodeRef, isOver } = useDroppable({
		id: questionId,
		disabled,
	});

	return (
		<span className="inline-flex group/option relative shrink-0">
			<span
				ref={setNodeRef}
				id={`question-${questionNumber}`}
				onClick={() => {
					if (selectedOption && !disabled) {
						onRemove(questionId);
					}
				}}
				className={cn(
					'align-middle border border-dashed rounded-md px-2 py-0.5 text-sm min-w-[160px] max-w-[160px] inline-block text-center mx-px overflow-hidden',
					selectedOption
						? isCorrect
							? 'border-green-500 bg-green-50'
							: isWrong
								? 'border-red-500 bg-red-50'
								: 'border-blue-500 bg-blue-50'
						: isOver
							? 'border-blue-500 bg-blue-100'
							: 'border-gray-500 bg-white',
					selectedOption && !disabled && 'cursor-pointer hover:opacity-80',
				)}
			>
				{selectedOption ? (
					<span className="flex items-center justify-center gap-1 truncate">
						<span className="truncate">{selectedOption.optionText}</span>
						{isCorrect && <span className="text-green-600 shrink-0">✓</span>}
						{isWrong && <span className="text-red-600 shrink-0">✗</span>}
					</span>
				) : (
					questionNumber
				)}
			</span>
		</span>
	);
};

export const ListeningMatchingQuestion: FC<Props> = ({
	questions,
	answers,
	onAnswerChange,
	sharedOptions,
	disabled = false,
	showCorrectAnswer = false,
}) => {
	const [activeId, setActiveId] = useState<string | null>(null);

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: {
				distance: 8,
			},
		}),
	);

	// Track which options are already used
	const usedOptions = new Set<string>();
	questions.forEach((q) => {
		const answer = answers.get(q.id);
		const answerValue = answer?.answer_data?.answer || answer?.answer || null;
		if (answerValue) {
			usedOptions.add(answerValue);
		}
	});

	const availableOptions = sharedOptions.filter(
		(opt) => !usedOptions.has(opt.optionKey),
	);

	const handleDragStart = (event: DragStartEvent) => {
		setActiveId(event.active.id as string);
	};

	const handleDragEnd = (event: DragEndEvent) => {
		const { active, over } = event;

		if (over && active.id !== over.id) {
			const optionKey = active.id as string;
			const questionId = over.id as string;

			const previousQuestion = questions.find((q) => {
				const answer = answers.get(q.id);
				const answerValue = answer?.answer_data?.answer || answer?.answer || null;
				return answerValue === optionKey;
			});

			if (previousQuestion) {
				onAnswerChange(previousQuestion.id, '');
			}

			onAnswerChange(questionId, optionKey);
		}

		setActiveId(null);
	};

	const handleRemoveOption = (questionId: string) => {
		if (!disabled) {
			onAnswerChange(questionId, '');
		}
	};

	return (
		<DndContext
			sensors={sensors}
			onDragStart={handleDragStart}
			onDragEnd={handleDragEnd}
		>
			<div className="space-y-2">
				{/* Options above questions */}
				<div className="rounded-md flex flex-wrap gap-3 bg-white justify-center">
					{(disabled ? sharedOptions : availableOptions).map((option) => (
						<DraggableOption
							key={option.optionKey}
							option={option}
							disabled={disabled}
						/>
					))}
				</div>

				{/* Questions with drop zones */}
				<table className="w-full">
					<tbody>
						{questions.map((question) => {
							const answer = answers.get(question.id);
							const answerValue =
								answer?.answer_data?.answer || answer?.answer || null;
							const selectedOption = answerValue
								? sharedOptions.find((opt) => opt.optionKey === answerValue)
								: null;

							const correctAnswer = question.question_config?.correctAnswer;
							const isCorrect = showCorrectAnswer && answerValue === correctAnswer;
							const isWrong =
								showCorrectAnswer && answerValue && answerValue !== correctAnswer;
							const isUnanswered = showCorrectAnswer && !answerValue;

							const correctOption = correctAnswer
								? sharedOptions.find((opt) => opt.optionKey === correctAnswer)
								: null;

							return (
								<tr key={question.id}>
									<td
										className="py-1 pr-2"
										dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(question.question_text) }}
									/>
									<td className="py-1 px-2 whitespace-nowrap">
										<DropZone
											questionId={question.id}
											questionNumber={question.question_number}
											selectedOption={selectedOption || null}
											isCorrect={isCorrect}
											isWrong={isWrong}
											disabled={disabled}
											onRemove={handleRemoveOption}
										/>
										{isWrong && correctOption && (
											<span className="text-xs text-green-600 font-semibold ml-2">
												✓ {correctOption.optionText}
											</span>
										)}
										{isUnanswered && correctOption && (
											<span className="text-xs text-blue-600 font-semibold ml-2">
												✓ {correctOption.optionText}
											</span>
										)}
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>

			<DragOverlay>
				{activeId ? (
					<Button variant="outline" size="sm" className="cursor-move shadow-lg">
						{sharedOptions.find((opt) => opt.optionKey === activeId)?.optionText}
					</Button>
				) : null}
			</DragOverlay>
		</DndContext>
	);
};
