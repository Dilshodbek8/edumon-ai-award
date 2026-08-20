import { Badge, MinimalTiptapEditor } from '@esm-front/shared-ui';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { Award, BackpackIcon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { DISPLAY_FONT } from './homework-canvas';

interface Props {
	/** The teacher-assigned score. A legitimate 0 is shown, not hidden. */
	score?: number | null;
	/** Feedback — may be tiptap HTML (teacher-typed) OR Markdown (AI-generated). */
	feedback?: string | null;
	/** Homework max score, when known — renders "score / max". */
	maxScore?: number | null;
	organizationId?: string;
}

// Feedback arrives in two shapes: teacher-typed feedback is tiptap HTML, while
// AI feedback ("AI bilan tekshirish") is Markdown. Rendering Markdown through the
// HTML editor leaves the body blank, so we detect and render each appropriately.
const HTML_TAG = /<\/?[a-z][\s\S]*>/i;

// Markdown element styling — kept local so it doesn't depend on the typography
// plugin. `node` is dropped so it isn't spread onto the DOM element.
const MD_COMPONENTS: Components = {
	h1: ({ node, ...p }) => (
		<h3 className="mt-3 mb-1 font-semibold text-base text-foreground" {...p} />
	),
	h2: ({ node, ...p }) => (
		<h4 className="mt-3 mb-1 font-semibold text-sm text-foreground" {...p} />
	),
	h3: ({ node, ...p }) => (
		<h5 className="mt-2 mb-1 font-medium text-sm text-foreground" {...p} />
	),
	p: ({ node, ...p }) => (
		<p className="mb-2 text-sm leading-relaxed text-muted-foreground" {...p} />
	),
	ul: ({ node, ...p }) => (
		<ul
			className="mb-2 ml-4 list-disc space-y-1 text-muted-foreground text-sm"
			{...p}
		/>
	),
	ol: ({ node, ...p }) => (
		<ol
			className="mb-2 ml-4 list-decimal space-y-1 text-muted-foreground text-sm"
			{...p}
		/>
	),
	li: ({ node, ...p }) => <li className="leading-relaxed" {...p} />,
	strong: ({ node, ...p }) => (
		<strong className="font-semibold text-foreground" {...p} />
	),
	code: ({ node, ...p }) => (
		<code className="rounded bg-muted px-1 py-0.5 text-xs" {...p} />
	),
	a: ({ node, ...p }) => (
		<a
			className="text-primary underline"
			target="_blank"
			rel="noreferrer"
			{...p}
		/>
	),
};

/**
 * Teacher's grade + written feedback, shown to the student once the homework is
 * graded (graded_at). The score is ALWAYS rendered — including a legitimate 0 —
 * so a zero grade is never mistaken for "not graded". Feedback is optional: when
 * the teacher left none, a muted note is shown instead of an empty body.
 *
 * Built on the same canvas language as the homework views (and mirrors the quiz
 * question-card: bordered panel + muted header strip + ring-inset icon tile +
 * Fraunces title), so it looks native both above a homework and in the quiz
 * results. Reused by text/file/vocabulary and the quiz so the grade reads
 * identically everywhere.
 */
export const TeacherFeedbackCard: FC<Props> = ({
	score,
	feedback,
	maxScore,
	organizationId,
}) => {
	const { t } = useTranslation();

	const scoreLabel =
		typeof maxScore === 'number'
			? `${formatNumberWithSpace(score ?? 0)} / ${formatNumberWithSpace(maxScore)}`
			: formatNumberWithSpace(score ?? 0);

	const isHtmlFeedback = !!feedback && HTML_TAG.test(feedback);

	return (
		<section className="overflow-hidden rounded-2xl border border-border/70 bg-background">
			<div className="flex flex-wrap items-center justify-between gap-3 border-border/60 border-b bg-muted/20 px-4 py-3.5 sm:px-6">
				<div className="flex items-center gap-3">
					<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
						<BackpackIcon className="h-5 w-5" />
					</span>
					<div>
						<h2
							style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.02em' }}
							className="text-lg font-medium leading-tight text-foreground sm:text-xl"
						>
							{t("O'qituvchi fikr-mulohazasi")}
						</h2>
						<p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
							{t('Baholash va izoh')}
						</p>
					</div>
				</div>
				<Badge
					variant="outline"
					className="gap-1.5 border-primary/25 bg-primary/[0.06] font-medium text-primary"
				>
					<Award className="h-3.5 w-3.5" />
					{scoreLabel} {t('ball')}
				</Badge>
			</div>
			<div className="px-4 py-4 sm:px-6 sm:py-5">
				{feedback ? (
					isHtmlFeedback ? (
						<MinimalTiptapEditor
							className="border-none p-0 shadow-none outline-none"
							hideToolbar
							readOnly
							organizationId={organizationId}
							value={feedback}
						/>
					) : (
						<ReactMarkdown remarkPlugins={[remarkGfm]} components={MD_COMPONENTS}>
							{feedback}
						</ReactMarkdown>
					)
				) : (
					<p className="text-sm text-muted-foreground">
						{t("O'qituvchi fikr-mulohaza qoldirmagan")}
					</p>
				)}
			</div>
		</section>
	);
};
