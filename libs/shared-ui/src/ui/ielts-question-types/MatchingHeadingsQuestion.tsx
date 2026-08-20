import {
	type DragEndEvent,
	DragOverlay,
	type DragStartEvent,
	useDraggable,
	useDroppable,
} from '@dnd-kit/core';
import { cn } from '../../lib/utils';
import {
	detectParagraphMarkers,
	type ParagraphMarker,
} from '../../lib/detect-paragraph-markers';
import { X } from 'lucide-react';
import { type FC, useMemo, useState } from 'react';
import DOMPurify from 'dompurify';

interface Props {
	passageContent: string;
	questions: any[];
	sharedOptions: Array<{ optionKey: string; optionText: string }>;
	answers: Map<string, string>;
	onAnswerChange: (questionId: string, headingKey: string) => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
}

// Draggable Heading Component
interface DraggableHeadingProps {
	optionKey: string;
	optionText: string;
	isUsed: boolean;
	disabled?: boolean;
}

export const DraggableHeading: FC<DraggableHeadingProps> = ({
	optionKey,
	optionText,
	isUsed,
	disabled,
}) => {
	const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
		id: optionKey,
		disabled: disabled || isUsed,
	});

	return (
		<div
			ref={setNodeRef}
			{...listeners}
			{...attributes}
			className={cn(
				'rounded p-3 text-sm transition-all cursor-move',
				isUsed
					? 'bg-gray-200 text-gray-500 line-through cursor-not-allowed'
					: 'border border-gray-300 bg-white hover:border-blue-400 hover:shadow-sm',
				isDragging && 'opacity-50',
			)}
		>
			<span className="mr-2 font-mono font-semibold">{optionKey}.</span>
			<span>{optionText}</span>
		</div>
	);
};

// Droppable Paragraph Component
interface DroppableParagraphProps {
	paragraph: ParagraphMarker;
	selectedHeading: string | undefined;
	sharedOptions: Array<{ optionKey: string; optionText: string }>;
	onRemove: () => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
}

export const DroppableParagraph: FC<DroppableParagraphProps> = ({
	paragraph,
	selectedHeading,
	sharedOptions,
	onRemove,
	disabled,
	showCorrectAnswer,
}) => {
	const { setNodeRef, isOver } = useDroppable({
		id: paragraph.questionId!,
		disabled,
	});

	const selectedOption = sharedOptions.find(
		(opt) => opt.optionKey === selectedHeading,
	);
	const isCorrect = selectedHeading === paragraph.correctAnswer;

	return (
		<div className="paragraph-section pb-2 mb-3">
			<div className="mb-3">
				<div
					ref={setNodeRef}
					className={cn(
						'w-full rounded-lg border-2 border-dashed p-3 transition-all',
						isOver
							? 'border-blue-500 bg-blue-50'
							: selectedHeading
								? 'border-gray-300 bg-white'
								: 'border-gray-300 bg-gray-50',
						showCorrectAnswer &&
							(isCorrect
								? 'border-green-500 bg-green-50'
								: selectedHeading && 'border-red-500 bg-red-50'),
					)}
				>
					{selectedHeading ? (
						<div className="flex items-start justify-between gap-2">
							<div className="flex-1">
								<span className="mr-2 font-mono font-semibold">
									{selectedOption?.optionKey}.
								</span>
								<span className="text-sm">{selectedOption?.optionText}</span>
							</div>
							{!disabled && !showCorrectAnswer && (
								<button
									type="button"
									onClick={onRemove}
									className="shrink-0 rounded p-1 hover:bg-gray-200"
								>
									<X className="h-4 w-4 text-gray-600" />
								</button>
							)}
						</div>
					) : (
						<div className="text-center text-sm text-gray-400">
							{paragraph.questionNumber}.{' '}
							{isOver ? 'Drop heading here' : 'Drag a heading here'}
						</div>
					)}
				</div>

				{showCorrectAnswer && (
					<div className="mt-2 space-y-2">
						{selectedHeading && !isCorrect && (
							<div className="rounded px-3 py-2 text-sm bg-red-50 border border-red-200">
								<div className="font-semibold text-red-700 mb-1">Your answer:</div>
								<div className="text-red-600">
									<span className="font-mono font-semibold mr-2">
										{selectedOption?.optionKey}.
									</span>
									<span>{selectedOption?.optionText}</span>
								</div>
							</div>
						)}
						<div
							className={cn(
								'rounded px-3 py-2 text-sm',
								isCorrect
									? 'bg-green-50 border border-green-200'
									: 'bg-green-50 border border-green-200',
							)}
						>
							<div className="font-semibold text-green-700 mb-1">
								{isCorrect ? '✓ Correct answer:' : 'Correct answer:'}
							</div>
							<div className="text-green-600">
								<span className="font-mono font-semibold mr-2">
									{paragraph.correctAnswer}.
								</span>
								<span>
									{
										sharedOptions.find((opt) => opt.optionKey === paragraph.correctAnswer)
											?.optionText
									}
								</span>
							</div>
						</div>
					</div>
				)}
			</div>

			<div
				className="prose prose-sm max-w-none dark:prose-invert"
				dangerouslySetInnerHTML={{
					__html: DOMPurify.sanitize(paragraph.content.replace(/\[HEADING:\s*[A-Z]\]/gi, '')),
				}}
			/>
		</div>
	);
};

// Passage with Drop Zones
interface PassageWithDropZonesProps {
	passageContent: string;
	questions: any[];
	answers: Map<string, string>;
	sharedOptions: Array<{ optionKey: string; optionText: string }>;
	onRemove: (questionId: string) => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
}

export const PassageWithDropZones: FC<PassageWithDropZonesProps> = ({
	passageContent,
	questions,
	answers,
	sharedOptions,
	onRemove,
	disabled,
	showCorrectAnswer,
}) => {
	const paragraphsWithQuestions = useMemo(() => {
		const markers = detectParagraphMarkers(passageContent);

		return markers.map((marker) => {
			const question = questions.find((q) =>
				q.question_text?.includes(`Paragraph ${marker.label}`),
			);

			return {
				...marker,
				questionId: question?.id,
				questionNumber: question?.question_number,
				correctAnswer: question?.question_config?.correctAnswer,
			};
		});
	}, [passageContent, questions]);

	const parts = useMemo(() => {
		const result: Array<{
			type: 'html' | 'paragraph';
			content?: string;
			paragraph?: ParagraphMarker;
		}> = [];

		if (paragraphsWithQuestions.length === 0) {
			return [{ type: 'html' as const, content: passageContent }];
		}
		let lastPos = 0;

		paragraphsWithQuestions.forEach((para) => {
			if (para.position > lastPos) {
				result.push({
					type: 'html',
					content: passageContent.substring(lastPos, para.position),
				});
			}

			result.push({
				type: 'paragraph',
				paragraph: para,
			});

			lastPos = para.position + para.content.length;
		});

		if (lastPos < passageContent.length) {
			result.push({
				type: 'html',
				content: passageContent.substring(lastPos),
			});
		}

		return result;
	}, [passageContent, paragraphsWithQuestions]);

	return (
		<div className="h-full overflow-y-auto bg-background px-6 pb-48">
			<div className="minimal-tiptap-editor">
				{parts.map((part, index) => {
					if (part.type === 'html') {
						let htmlContent = part.content || '';
						if (showCorrectAnswer) {
							sharedOptions.forEach((option) => {
								const marker = `\\[HEADING:\\s*${option.optionKey}\\]`;
								const replacement = `<strong style="color: #2563eb; background-color: #dbeafe; padding: 2px 6px; border-radius: 4px;">${option.optionKey}. ${option.optionText}</strong>`;
								const regex = new RegExp(marker, 'gi');
								htmlContent = htmlContent.replace(regex, replacement);
							});
						} else {
							htmlContent = htmlContent.replace(/\[HEADING:\s*[A-Z]\]/gi, '');
						}

						return (
							<div
								key={index}
								className="tiptap ProseMirror py-4 [&_p.text-node:empty]:min-h-[1.5em]"
								dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(htmlContent) }}
							/>
						);
					} else if (part.type === 'paragraph' && part.paragraph?.questionId) {
						const selectedHeading = answers.get(part.paragraph.questionId);
						return (
							<DroppableParagraph
								key={index}
								paragraph={part.paragraph}
								selectedHeading={selectedHeading}
								sharedOptions={sharedOptions}
								onRemove={() => onRemove(part.paragraph!.questionId!)}
								disabled={disabled}
								showCorrectAnswer={showCorrectAnswer}
							/>
						);
					}
					return null;
				})}
			</div>
		</div>
	);
};

// List of Headings
interface ListOfHeadingsProps {
	questions: any[];
	sharedOptions: Array<{ optionKey: string; optionText: string }>;
	answers: Map<string, string>;
	disabled?: boolean;
}

export const ListOfHeadings: FC<ListOfHeadingsProps> = ({
	questions,
	sharedOptions,
	answers,
	disabled,
}) => {
	const usedHeadings = useMemo(() => {
		return new Set(Array.from(answers.values()));
	}, [answers]);

	return (
		<div className="matching-headings-container">
			<div className="rounded-lg border border-gray-200 bg-gray-50 p-4 sticky top-0 z-10">
				<h4 className="mb-3 font-bold text-base">
					Questions {questions[0]?.question_number}-
					{questions[questions.length - 1]?.question_number}
				</h4>
				<h5 className="mb-3 font-bold text-sm">List of Headings</h5>
				<div className="grid grid-cols-1 gap-2">
					{sharedOptions.map((option) => {
						const isUsed = usedHeadings.has(option.optionKey);

						return (
							<DraggableHeading
								key={option.optionKey}
								optionKey={option.optionKey}
								optionText={option.optionText}
								isUsed={isUsed}
								disabled={disabled}
							/>
						);
					})}
				</div>
			</div>

			<div className="mt-4 text-sm text-gray-600 italic">
				Drag headings from the list above and drop them onto the paragraph markers
				[A], [B], [C], etc. in the passage on the left.
			</div>
		</div>
	);
};

// Main wrapper component
interface MatchingHeadingsContextProps {
	passageContent: string;
	questions: any[];
	sharedOptions: Array<{ optionKey: string; optionText: string }>;
	answers: Map<string, string>;
	onAnswerChange: (questionId: string, headingKey: string) => void;
	disabled?: boolean;
	showCorrectAnswer?: boolean;
	renderLeftPanel: (props: any) => React.ReactNode;
	renderRightPanel: (props: any) => React.ReactNode;
}

export const MatchingHeadingsContext: FC<MatchingHeadingsContextProps> = ({
	passageContent,
	questions,
	sharedOptions,
	answers,
	onAnswerChange,
	disabled,
	showCorrectAnswer,
	renderLeftPanel,
	renderRightPanel,
}) => {
	const [activeId, setActiveId] = useState<string | null>(null);

	const handleDragStart = (event: DragStartEvent) => {
		setActiveId(event.active.id as string);
	};

	const handleDragEnd = (event: DragEndEvent) => {
		const { active, over } = event;

		if (over && active.id !== over.id) {
			onAnswerChange(over.id as string, active.id as string);
		}

		setActiveId(null);
	};

	const handleRemoveHeading = (questionId: string) => {
		onAnswerChange(questionId, '');
	};

	const activeOption = sharedOptions.find((opt) => opt.optionKey === activeId);

	const leftPanelProps = {
		passageContent,
		questions,
		answers,
		sharedOptions,
		onRemove: handleRemoveHeading,
		disabled,
		showCorrectAnswer,
	};

	const rightPanelProps = {
		questions,
		sharedOptions,
		answers,
		disabled,
	};

	return (
		<>
			{renderLeftPanel(leftPanelProps)}
			{renderRightPanel(rightPanelProps)}

			<DragOverlay>
				{activeId && activeOption ? (
					<div className="rounded border-2 border-blue-500 bg-white p-3 text-sm shadow-lg">
						<span className="mr-2 font-mono font-semibold">
							{activeOption.optionKey}.
						</span>
						<span>{activeOption.optionText}</span>
					</div>
				) : null}
			</DragOverlay>
		</>
	);
};

// Default export
export const MatchingHeadingsQuestion: FC<Props> = (props) => {
	return (
		<ListOfHeadings
			questions={props.questions}
			sharedOptions={props.sharedOptions}
			answers={props.answers}
			disabled={props.disabled}
		/>
	);
};
