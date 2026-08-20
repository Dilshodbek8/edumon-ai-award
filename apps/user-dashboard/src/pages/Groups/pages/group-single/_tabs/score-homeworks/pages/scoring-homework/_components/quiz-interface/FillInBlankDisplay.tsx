import { CheckIcon, XIcon } from 'lucide-react';
import DOMPurify from 'dompurify';
import { cn } from '@esm-front/shared-ui';

type FillInBlankDisplayProps = {
	question: any;
	studentBlankAnswers: { id: string; answer: string }[];
	correctBlankAnswers: { id: string; correct_answers: string[] }[];
};

export function FillInBlankDisplay({
	question,
	studentBlankAnswers,
	correctBlankAnswers,
}: FillInBlankDisplayProps) {
	const blanks = question.question_config?.blanks || [];

	// Parse question text and replace blank markers with answer displays.
	// The field is `question_text` (the TestQuestions column the rest of the quiz
	// uses) — `question.name` doesn't exist, so it sanitized `undefined` → "" →
	// no blanks parsed → the whole fill-in-blank card rendered empty.
	let questionHtml = DOMPurify.sanitize(question.question_text ?? '');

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

			// Find student's answer for this blank
			const studentBlank = studentBlankAnswers.find((sb) => sb.id === blank.id);
			const studentAnswer = studentBlank?.answer || '';

			// Find correct answers for this blank
			const correctBlank = correctBlankAnswers.find((cb) => cb.id === blank.id);
			const correctAnswers = correctBlank?.correct_answers || [];

			// Check if student answer is correct
			const isCorrect = correctAnswers.some(
				(correctAns: string) =>
					correctAns.trim().toLowerCase() === studentAnswer.trim().toLowerCase(),
			);

			// Display the answer with correct/incorrect styling
			parts.push(
				<span
					key={`blank-${blank.id}`}
					className={cn(
						'mx-1 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 font-medium',
						isCorrect
							? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
							: 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-400',
					)}
				>
					{isCorrect ? (
						<CheckIcon className="h-4 w-4" />
					) : (
						<XIcon className="h-4 w-4" />
					)}
					<span>{studentAnswer || '(Empty)'}</span>
					{!isCorrect && correctAnswers.length > 0 && (
						<span className="ml-2 text-sm text-emerald-600 dark:text-emerald-400">
							(Correct: {correctAnswers.join(' / ')})
						</span>
					)}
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
		<div className="flex flex-wrap items-center gap-1 text-base leading-loose">
			{parts}
		</div>
	);
}
