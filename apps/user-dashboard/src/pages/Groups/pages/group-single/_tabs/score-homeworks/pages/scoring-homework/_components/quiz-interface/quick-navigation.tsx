import type {
	StudentAnswerWithQuestionDto,
	StudentHomeworkTestQuestionDto,
} from '@esm-front/shared';
import { useTranslation } from 'react-i18next';
import { calculateAnswers } from '../../utils/find-test-answers-stat';
import { DISPLAY_FONT, MONO_FONT } from './_ui';

interface Props {
	readonly goToQuestion: (questionIndex: number) => void;
	readonly questions: StudentHomeworkTestQuestionDto[];
	readonly studentAnswers: StudentAnswerWithQuestionDto[];
	readonly totalQuestions: number;
}

export function QuickNavigation({
	questions,
	goToQuestion,
	studentAnswers,
	totalQuestions,
}: Props) {
	const { t } = useTranslation();
	const {
		results,
		correctedAnswersCount,
		wrongAnswersCount,
		totalAnswersCount,
	} = calculateAnswers(questions, studentAnswers, totalQuestions);

	const pct = totalAnswersCount
		? Math.round((correctedAnswersCount / totalAnswersCount) * 100)
		: 0;

	return (
		<div className="w-full max-w-sm shrink-0 rounded-2xl border border-border/70 bg-card p-4 lg:sticky lg:top-4">
			{/* Header: title + correct/total score */}
			<div className="flex items-center justify-between gap-2">
				<h2 className="text-sm font-semibold text-foreground">
					{t('Talaba javoblari')}
				</h2>
				<span
					style={{ fontFamily: MONO_FONT }}
					className="text-sm font-semibold tabular-nums text-foreground"
				>
					{correctedAnswersCount}
					<span className="text-muted-foreground/60">/{totalAnswersCount}</span>
				</span>
			</div>

			{/* Score ratio bar */}
			<div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
				<div
					className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
					style={{ width: `${pct}%` }}
				/>
			</div>
			<p className="mt-1.5 text-[11px] text-muted-foreground">
				<span
					style={{ fontFamily: DISPLAY_FONT }}
					className="font-semibold text-foreground"
				>
					{pct}%
				</span>{' '}
				{t("to'g'ri")}
			</p>

			{/* Stat chips */}
			<div className="mt-3 grid grid-cols-3 gap-2">
				<Stat
					label={t("To'g'ri")}
					value={correctedAnswersCount}
					className="text-emerald-600 dark:text-emerald-400"
				/>
				<Stat
					label={t("Noto'g'ri")}
					value={wrongAnswersCount}
					className="text-rose-600 dark:text-rose-400"
				/>
				<Stat
					label={t('Barchasi')}
					value={totalAnswersCount}
					className="text-foreground"
				/>
			</div>

			{/* Jump grid */}
			<div className="mt-4 grid grid-cols-6 gap-1.5">
				{questions?.map((_question, index) => {
					const ok = results[index]?.isCorrect;
					return (
						<button
							key={index}
							type="button"
							onClick={() => goToQuestion(index + 1)}
							style={{ fontFamily: MONO_FONT }}
							className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold tabular-nums text-white transition-transform hover:scale-105 ${
								ok
									? 'bg-emerald-500 hover:bg-emerald-600'
									: 'bg-rose-500 hover:bg-rose-600'
							}`}
						>
							{index + 1}
						</button>
					);
				})}
			</div>
		</div>
	);
}

function Stat({
	label,
	value,
	className,
}: {
	label: string;
	value: number;
	className?: string;
}) {
	return (
		<div className="rounded-xl bg-muted/50 px-2 py-2 text-center">
			<div
				style={{ fontFamily: MONO_FONT }}
				className={`text-xl font-semibold tabular-nums ${className ?? ''}`}
			>
				{value}
			</div>
			<div className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
				{label}
			</div>
		</div>
	);
}
