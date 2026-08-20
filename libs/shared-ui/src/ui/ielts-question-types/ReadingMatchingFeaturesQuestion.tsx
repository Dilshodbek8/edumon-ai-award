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
import { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';

interface Props {
	questions: any[];
	answers: Map<string, any>;
	onAnswerChange: (questionId: string, answer: string) => void;
	sharedOptions: Array<{ optionKey: string; optionText: string }>;
	groupText?: string;
	instruction?: string;
	questionNumberStart?: number;
	questionNumberEnd?: number;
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
			<span className="font-bold text-sm">{option.optionKey}</span>
			<span className="text-sm ml-1">{option.optionText}</span>
		</Button>
	);
};

interface InlineDropZoneProps {
	questionId: string;
	questionNumber: number;
	selectedOption: { optionKey: string; optionText: string } | null;
	isCorrect?: boolean;
	isWrong?: boolean;
	correctOption?: { optionKey: string; optionText: string } | null;
	disabled?: boolean;
	onRemove: (questionId: string) => void;
}

const InlineDropZone: FC<InlineDropZoneProps> = ({
	questionId,
	questionNumber,
	selectedOption,
	isCorrect,
	isWrong,
	correctOption,
	disabled,
	onRemove,
}) => {
	const { setNodeRef, isOver } = useDroppable({
		id: questionId,
		disabled,
	});

	return (
		<span className="inline-flex group/option relative">
			<span
				ref={setNodeRef}
				id={`question-${questionNumber}`}
				data-question-id={questionId}
				onClick={() => {
					if (selectedOption && !disabled) {
						onRemove(questionId);
					}
				}}
				className={cn(
					'align-middle border-2 border-dashed rounded-md px-1 py-0 text-sm min-w-[150px] inline-block text-center mx-px',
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
					<>
						<span className={cn(isWrong && 'line-through')}>
							{selectedOption.optionKey}. {selectedOption.optionText}
						</span>
						{isCorrect && <span className="text-green-600 ml-1">✓</span>}
						{isWrong && <span className="text-red-600 ml-1">✗</span>}
						{isWrong && correctOption && (
							<span className="block text-xs text-green-600 font-semibold mt-1">
								✓ {correctOption.optionKey}. {correctOption.optionText}
							</span>
						)}
					</>
				) : disabled && correctOption ? (
					<span className="text-blue-600 font-semibold">
						{correctOption.optionKey}. {correctOption.optionText}
					</span>
				) : (
					questionNumber
				)}
			</span>
		</span>
	);
};

export const ReadingMatchingFeaturesQuestion: FC<Props> = ({
	questions,
	answers,
	onAnswerChange,
	sharedOptions,
	groupText,
	instruction,
	questionNumberStart,
	questionNumberEnd,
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

	const textSegments = useMemo(() => {
		if (!groupText) return [];

		const processedText = groupText.replace(
			/<p([^>]*)>/g,
			(match, attributes) => {
				if (attributes.includes('class=')) {
					return match.replace(/class="([^"]*)"/, 'class="$1 inline-block"');
				} else {
					return `<p${attributes} class="inline-block">`;
				}
			},
		);

		const segments: Array<{
			type: 'text' | 'dropzone';
			content: string;
			questionIndex?: number;
		}> = [];
		const parts = processedText.split(/_{2,}/);

		parts.forEach((part, index) => {
			if (part) {
				segments.push({ type: 'text', content: part });
			}
			if (index < parts.length - 1 && index < questions.length) {
				segments.push({ type: 'dropzone', content: '', questionIndex: index });
			}
		});

		return segments;
	}, [groupText, questions]);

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
			<div className="flex flex-col gap-y-4 py-6">
				<div className="space-y-3">
					{questionNumberStart && questionNumberEnd && (
						<h3 className="font-bold text-lg">
							Questions {questionNumberStart}-{questionNumberEnd}
						</h3>
					)}
					{instruction && (
						<div
							className="prose prose-sm italic dark:prose-invert"
							dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(instruction) }}
						/>
					)}
				</div>

				<div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
					<h4 className="font-semibold text-sm text-gray-700 mb-3">Options</h4>
					<div className="flex flex-wrap gap-2">
						{(disabled ? sharedOptions : availableOptions).map((option) => (
							<DraggableOption
								key={option.optionKey}
								option={option}
								disabled={disabled}
							/>
						))}
					</div>
				</div>

				{groupText && (
					<div className="leading-7">
						{textSegments.map((segment, index) => {
							if (segment.type === 'text') {
								return (
									<span
										key={`text-${index}`}
										dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(segment.content) }}
									/>
								);
							} else if (
								segment.type === 'dropzone' &&
								segment.questionIndex !== undefined
							) {
								const question = questions[segment.questionIndex];
								if (!question) return null;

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
								const correctOption = correctAnswer
									? sharedOptions.find((opt) => opt.optionKey === correctAnswer)
									: null;

								return (
									<InlineDropZone
										key={`dropzone-${question.id}`}
										questionId={question.id}
										questionNumber={question.question_number}
										selectedOption={selectedOption || null}
										isCorrect={isCorrect}
										isWrong={isWrong}
										correctOption={correctOption}
										disabled={disabled}
										onRemove={handleRemoveOption}
									/>
								);
							}
							return null;
						})}
					</div>
				)}
			</div>

			<DragOverlay>
				{activeId ? (
					<Button variant="outline" size="sm" className="cursor-move shadow-lg">
						<span className="font-bold text-sm">
							{sharedOptions.find((opt) => opt.optionKey === activeId)?.optionKey}
						</span>
						<span className="text-sm ml-1">
							{sharedOptions.find((opt) => opt.optionKey === activeId)?.optionText}
						</span>
					</Button>
				) : null}
			</DragOverlay>
		</DndContext>
	);
};
