import { Input } from '@esm-front/shared-ui';
import type { StudentHomeworkTestQuestionDto } from '@esm-front/shared';
import DOMPurify from 'dompurify';
import { useCallback, useEffect, useRef, useState } from 'react';

type FillInBlankQuestionProps = {
	question: StudentHomeworkTestQuestionDto;
	initialAnswers: Record<string, string>;
	onAnswerChange: (blankId: string, answer: string) => void;
};

export function FillInBlankQuestion({
	question,
	initialAnswers,
	onAnswerChange,
}: FillInBlankQuestionProps) {
	const [localAnswers, setLocalAnswers] =
		useState<Record<string, string>>(initialAnswers);
	const debounceTimersRef = useRef<Record<string, NodeJS.Timeout>>({});
	const localAnswersRef = useRef<Record<string, string>>(initialAnswers);

	// Keep ref in sync with state
	useEffect(() => {
		localAnswersRef.current = localAnswers;
	}, [localAnswers]);

	// Update local answers when initial answers change
	useEffect(() => {
		setLocalAnswers(initialAnswers);
	}, [initialAnswers]);

	const handleInputChange = useCallback(
		(blankId: string, value: string) => {
			// Update local state immediately for UI responsiveness
			setLocalAnswers((prev) => ({
				...prev,
				[blankId]: value,
			}));

			// Clear existing timer for this blank
			if (debounceTimersRef.current[blankId]) {
				clearTimeout(debounceTimersRef.current[blankId]);
			}

			// Set new timer to call parent handler after 500ms
			const timer = setTimeout(() => {
				onAnswerChange(blankId, value);
				delete debounceTimersRef.current[blankId];
			}, 500);

			debounceTimersRef.current[blankId] = timer;
		},
		[onAnswerChange],
	);

	// Cleanup timers on unmount and flush pending changes
	useEffect(() => {
		return () => {
			// Flush all pending timers immediately on unmount
			Object.entries(debounceTimersRef.current).forEach(([blankId, timer]) => {
				clearTimeout(timer);
				// Get the latest value from ref (not stale state)
				const value = localAnswersRef.current[blankId];
				if (value !== undefined) {
					onAnswerChange(blankId, value);
				}
			});
			debounceTimersRef.current = {};
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const blanks = (question as any).question_config?.blanks || [];

	// Parse question text and replace blank markers with inputs
	let questionHtml = DOMPurify.sanitize(question.question_text);

	// Strip block-level HTML elements to prevent line breaks
	questionHtml = questionHtml
		.replace(/<\/?p[^>]*>/gi, ' ')
		.replace(/<br\s*\/?>/gi, ' ')
		.replace(/<\/?div[^>]*>/gi, ' ')
		.replace(/\s+/g, ' ')
		.trim();

	const parts: (string | JSX.Element)[] = [];
	let lastIndex = 0;
	let blankCounter = 0;

	// Match blank markers: ___1___ (numbered) or _____ (unnumbered, 3+ underscores)
	const blankRegex = /___(\d+)___|_{3,}/g;
	let match: RegExpExecArray | null;

	while ((match = blankRegex.exec(questionHtml)) !== null) {
		let blank: any;

		if (match[1]) {
			// Numbered blank like ___1___
			const blankNumber = parseInt(match[1]);
			blank = blanks.find((b: any) => b.position === blankNumber - 1);
		} else {
			// Unnumbered blank like _____
			blank = blanks[blankCounter];
			blankCounter++;
		}

		if (blank) {
			// Add text before the blank
			if (match.index > lastIndex) {
				parts.push(
					<span
						key={`text-${lastIndex}`}
						dangerouslySetInnerHTML={{
							__html: questionHtml.substring(lastIndex, match.index),
						}}
					/>,
				);
			}

			// Add input for the blank
			const inputValue = localAnswers[blank.id] || '';
			const inputWidth = Math.max(80, (inputValue.length || 3) * 8 + 32);
			parts.push(
				<span key={`input-wrapper-${blank.id}`} className="inline-block">
					<Input
						key={blank.id}
						id={`blank-${question.id}-${blank.id}`}
						placeholder="___"
						value={inputValue}
						onChange={(e) => handleInputChange(blank.id, e.target.value)}
						className="mx-1 h-8 px-2 text-center"
						style={{ width: `${inputWidth}px` }}
						autoComplete="off"
					/>
				</span>,
			);

			lastIndex = match.index + match[0].length;
		}
	}

	// Add remaining text
	if (lastIndex < questionHtml.length) {
		parts.push(
			<span
				key={`text-${lastIndex}`}
				dangerouslySetInnerHTML={{
					__html: questionHtml.substring(lastIndex),
				}}
			/>,
		);
	}

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center gap-1 text-base">{parts}</div>
		</div>
	);
}
