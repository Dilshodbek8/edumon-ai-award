import type {
	ChoiceQuestionConfig,
	StudentHomeworkTestQuestionDto,
} from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import DOMPurify from 'dompurify';
import { Check as CheckIcon, X as XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type MultipleChoiceResultDisplayProps = {
	question: StudentHomeworkTestQuestionDto;
	studentAnswerIds: string[];
	correctAnswerIds: string[];
	/** Whether the student got the whole question right (drives the verdict). */
	isCorrect: boolean;
};

// Mirrors the teacher (user-dashboard) marking view: question + verdict chip,
// then option rows tinted by state with marker bubbles and per-row tags.
export function MultipleChoiceResultDisplay({
	question,
	studentAnswerIds,
	correctAnswerIds,
	isCorrect,
}: MultipleChoiceResultDisplayProps) {
	const { t } = useTranslation();

	const options =
		(question.question_config as ChoiceQuestionConfig)?.options || [];
	const chosen = new Set(studentAnswerIds);
	const correct = new Set(correctAnswerIds);

	return (
		<div className="space-y-4">
			{/* Question + verdict */}
			<div className="flex items-start justify-between gap-3">
				{question.question_text && (
					<h3
						className="flex-1 font-medium text-base leading-snug lg:text-lg"
						dangerouslySetInnerHTML={{
							__html: DOMPurify.sanitize(question.question_text),
						}}
					/>
				)}
				<span
					className={cn(
						'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold text-xs',
						isCorrect
							? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
							: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
					)}
				>
					{isCorrect ? (
						<CheckIcon className="h-3.5 w-3.5" />
					) : (
						<XIcon className="h-3.5 w-3.5" />
					)}
					{isCorrect ? t("To'g'ri") : t("Noto'g'ri")}
				</span>
			</div>

			{/* Options */}
			<div className="space-y-2">
				{options.map((option) => {
					const isCorrectOpt = correct.has(option.key);
					const isChosen = chosen.has(option.key);
					// Three states: correct answer, student's wrong pick, neutral.
					const tone = isCorrectOpt ? 'correct' : isChosen ? 'wrong' : 'neutral';

					return (
						<div
							key={option.key}
							className={cn(
								'flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors',
								tone === 'correct' && 'border-emerald-500/40 bg-emerald-500/[0.06]',
								tone === 'wrong' && 'border-rose-500/40 bg-rose-500/[0.06]',
								tone === 'neutral' && 'border-border/60',
							)}
						>
							<span
								className={cn(
									'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-bold text-xs',
									tone === 'correct' && 'bg-emerald-500 text-white',
									tone === 'wrong' && 'bg-rose-500 text-white',
									tone === 'neutral' && 'bg-muted text-muted-foreground',
								)}
							>
								{tone === 'correct' ? (
									<CheckIcon className="h-4 w-4" />
								) : tone === 'wrong' ? (
									<XIcon className="h-4 w-4" />
								) : (
									option.key
								)}
							</span>
							<div
								className="flex-1 text-sm leading-snug"
								dangerouslySetInnerHTML={{
									__html: DOMPurify.sanitize(option.text ?? ''),
								}}
							/>
							{isChosen && (
								<span
									className={cn(
										'shrink-0 rounded-full px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wide',
										isCorrectOpt
											? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
											: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
									)}
								>
									{t('Sizning javobingiz')}
								</span>
							)}
							{!isChosen && isCorrectOpt && (
								<span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-[10px] text-emerald-600 uppercase tracking-wide dark:text-emerald-400">
									{t("To'g'ri javob")}
								</span>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
}
