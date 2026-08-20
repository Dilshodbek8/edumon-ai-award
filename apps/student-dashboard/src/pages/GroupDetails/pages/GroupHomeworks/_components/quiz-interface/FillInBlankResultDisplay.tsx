import { cn } from '@esm-front/shared-ui';
import type { StudentHomeworkTestQuestionDto } from '@esm-front/shared';
import DOMPurify from 'dompurify';
import { CheckIcon, XIcon } from 'lucide-react';
import { useMemo } from 'react';

type FillInBlankResultDisplayProps = {
	question: StudentHomeworkTestQuestionDto;
	studentBlankAnswers: { id: string; answer: string }[];
	correctBlankAnswers: { id: string; correct_answers: string[] }[];
};

export function FillInBlankResultDisplay({
	question,
	studentBlankAnswers,
	correctBlankAnswers,
}: FillInBlankResultDisplayProps) {
	const questionConfig = (question as any).question_config;
	const blanks = questionConfig?.blanks || [];

	// Parse and render the question with inline results
	const renderQuestionWithResults = useMemo(() => {
		let questionHtml = DOMPurify.sanitize(question.question_text);

		// Strip HTML block elements to prevent line breaks
		questionHtml = questionHtml
			.replace(/<\/?p[^>]*>/gi, ' ')
			.replace(/<br\s*\/?>/gi, ' ')
			.replace(/<\/?div[^>]*>/gi, ' ')
			.replace(/\s+/g, ' ')
			.trim();

		const parts: React.ReactNode[] = [];
		let lastIndex = 0;
		const blankRegex = /___(\d+)___|_{3,}/g;
		let match: RegExpExecArray | null;
		let blankCounter = 0;

		while ((match = blankRegex.exec(questionHtml)) !== null) {
			// Add text before the blank
			if (match.index > lastIndex) {
				const textBefore = questionHtml.substring(lastIndex, match.index);
				parts.push(
					<span
						key={`text-${lastIndex}`}
						dangerouslySetInnerHTML={{ __html: textBefore }}
					/>,
				);
			}

			// Determine which blank this is
			let blank: any;
			if (match[1]) {
				// Numbered blank (e.g., ___1___)
				const position = parseInt(match[1]) - 1;
				blank = blanks.find((b: any) => b.position === position);
			} else {
				// Unnumbered blank (e.g., _____)
				blank = blanks[blankCounter];
				blankCounter++;
			}

			if (blank) {
				// Get student answer
				const studentBlank = studentBlankAnswers.find((sb) => sb.id === blank.id);
				const studentAnswer = studentBlank?.answer || '';

				// Get correct answers
				const correctBlank = correctBlankAnswers.find((cb) => cb.id === blank.id);
				const correctAnswers = correctBlank?.correct_answers || [];

				// Check if student answer is correct (case-insensitive)
				const isCorrect = correctAnswers.some(
					(correctAns) =>
						correctAns.trim().toLowerCase() === studentAnswer.trim().toLowerCase(),
				);

				// Render result inline — matches the teacher marking view: an
				// emerald/rose token chip, with the correct answer shown inline
				// when the student got it wrong.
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
						<span className="font-normal">
							{studentAnswer || (
								<span className="text-muted-foreground italic">(Empty)</span>
							)}
						</span>
						{!isCorrect && correctAnswers.length > 0 && (
							<span className="ml-2 text-emerald-600 text-sm dark:text-emerald-400">
								(Correct: {correctAnswers.join(' / ')})
							</span>
						)}
					</span>,
				);
			}

			lastIndex = match.index + match[0].length;
		}

		// Add remaining text after last blank
		if (lastIndex < questionHtml.length) {
			const textAfter = questionHtml.substring(lastIndex);
			parts.push(
				<span
					key={`text-${lastIndex}`}
					dangerouslySetInnerHTML={{ __html: textAfter }}
				/>,
			);
		}

		return (
			<div className="flex flex-wrap items-center gap-1 text-base leading-loose">
				{parts}
			</div>
		);
	}, [question.question_text, blanks, studentBlankAnswers, correctBlankAnswers]);

	return <div className="space-y-4">{renderQuestionWithResults}</div>;
}
