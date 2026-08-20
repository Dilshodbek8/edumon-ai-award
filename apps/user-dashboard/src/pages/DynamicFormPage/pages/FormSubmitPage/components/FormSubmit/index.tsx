import { Button, cn } from '@esm-front/shared-ui';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { type FC, useEffect, useMemo, useState } from 'react';
import { FormProvider, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type {
	FormAdditionalAttributes,
	FormElementInstance,
} from '../../../Builder/_components/FormElements';
import { useValidateForm } from '../../hooks/useValidateForm';
import { ThemeSwitch } from '../public-theme-switch';
import { SubmissionSuccessful } from '../submission-successfully';
import UnifiedFormRenderer from './unified-form-renderer';

interface FormSubmitComponentProps {
	content: FormElementInstance[];
	formId: string | null;
	bannerUrl: string | null;
	statisSubmissionFields: FormAdditionalAttributes;
}

const FormSubmitComponent: FC<FormSubmitComponentProps> = ({
	content,
	formId,
	bannerUrl,
	statisSubmissionFields,
}) => {
	const {
		renderKey,
		handleReset,
		submitForm,
		submitValue,
		successfullySubmitted,
		setSuccessfullySubmitted,
		form,
		formErrors,
		formValues,
		isPending,
	} = useValidateForm({ content, formId, statisSubmissionFields });

	const { t } = useTranslation();

	if (successfullySubmitted) {
		return (
			<SubmissionSuccessful
				handleReset={handleReset}
				onClose={setSuccessfullySubmitted}
			/>
		);
	}

	return (
		<div className="min-h-screen bg-muted/40">
			<FormProvider {...form}>
				<CompletionBar content={content} />

				<div className="mx-auto w-full max-w-xl px-3 pt-3 pb-16 sm:max-w-2xl sm:px-4 sm:pt-8 sm:pb-24">
					{/* BANNER / MASTHEAD */}
					{bannerUrl ? (
						<div className="relative mb-5 overflow-hidden rounded-2xl border border-border/60 sm:mb-8 sm:rounded-3xl">
							<img
								src={bannerUrl}
								alt="Form banner"
								loading="lazy"
								className="h-32 w-full object-cover sm:h-56"
							/>
							<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
						</div>
					) : (
						<div className="relative mb-5 overflow-hidden rounded-2xl border border-border/60 bg-background sm:mb-8 sm:rounded-3xl">
							<div className="relative flex h-20 items-end bg-gradient-to-br from-amber-100/60 via-rose-50 to-emerald-100/60 px-4 py-3 dark:from-amber-500/10 dark:via-rose-500/5 dark:to-emerald-500/10 sm:h-32 sm:px-6 sm:py-5">
								<div
									aria-hidden
									className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:22px_22px]"
								/>
								<span className="relative font-mono text-[9.5px] uppercase tracking-[0.24em] text-foreground/70 sm:text-[10px] sm:tracking-[0.28em]">
									— {t('Anketa')}
								</span>
							</div>
						</div>
					)}

					{/* INTRO */}
					<div className="mb-5 flex flex-col gap-2 sm:mb-8 sm:gap-3">
						<span className="inline-flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.22em] text-muted-foreground sm:text-[10px] sm:tracking-[0.24em]">
							<span aria-hidden className="h-[1px] w-4 bg-foreground/60 sm:w-5" />
							{t('Shakl')}
						</span>
						<h1 className="font-serif text-[1.5rem] leading-[1.15] tracking-tight sm:text-[2.25rem] sm:leading-[1.1]">
							{t('Ma‘lumotlaringizni qoldiring')}
						</h1>
						<p className="max-w-[52ch] text-[13px] leading-relaxed text-muted-foreground sm:text-[14.5px]">
							{t(
								'Quyidagi maydonlarni to‘ldiring. Majburiy maydonlar yulduzcha (*) bilan belgilangan.',
							)}
						</p>
					</div>

					{/* FORM */}
					<form
						key={renderKey}
						autoComplete="off"
						onSubmit={form.handleSubmit(submitForm)}
					>
						<UnifiedFormRenderer
							content={content}
							formValues={formValues}
							formErrors={formErrors}
							submitValue={submitValue}
						/>

						{/* FOOTER CTA */}
						<div className="mt-6 flex flex-col-reverse items-stretch gap-3 border-t border-border/60 pt-5 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
							<button
								type="reset"
								disabled={isPending}
								onClick={handleReset}
								className={cn(
									'inline-flex items-center justify-center gap-2 self-center sm:self-start',
									'font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground sm:text-[10.5px] sm:tracking-[0.22em]',
									'transition-colors hover:text-foreground disabled:opacity-50',
								)}
							>
								<RotateCcw className="h-3.5 w-3.5" />
								{t('Bekor qilish')}
							</button>

							<Button
								loading={isPending}
								size="md"
								disabled={form.formState.isSubmitting}
								className="h-11 w-full gap-2 rounded-full px-6 text-[13px] font-medium tracking-wide sm:h-12 sm:w-auto sm:px-7"
							>
								<span>{t('Yuborish')}</span>
								<ArrowRight className="h-4 w-4" />
							</Button>
						</div>

						<p className="mt-4 text-center font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70 sm:mt-6 sm:text-[10px] sm:tracking-[0.22em]">
							{t('Maxfiylik kafolatlanadi')}
						</p>
					</form>
				</div>
			</FormProvider>
			<ThemeSwitch />
		</div>
	);
};

function CompletionBar({ content }: { content: FormElementInstance[] }) {
	const values = useWatch();

	const total = useMemo(() => {
		const dynamicCount = (content ?? []).filter(
			(el) =>
				el.type !== 'SeparatorField' &&
				el.type !== 'SpacerField' &&
				el.type !== 'ParagraphField' &&
				el.type !== 'SubTitleField',
		).length;
		return 3 + dynamicCount;
	}, [content]);

	const filled = useMemo(() => {
		if (!values || typeof values !== 'object') return 0;
		return Object.values(values).reduce<number>((acc, v) => {
			if (v === undefined || v === null || v === '') return acc;
			if (Array.isArray(v) && v.length === 0) return acc;
			return acc + 1;
		}, 0);
	}, [values]);

	const [pct, setPct] = useState(0);
	useEffect(() => {
		const next =
			total === 0 ? 0 : Math.min(100, Math.round((filled / total) * 100));
		const raf = requestAnimationFrame(() => setPct(next));
		return () => cancelAnimationFrame(raf);
	}, [filled, total]);

	return (
		<div className="sticky top-0 z-30 h-[3px] w-full bg-border/40">
			<div
				className="h-full bg-foreground transition-[width] duration-500 ease-out"
				style={{ width: `${pct}%` }}
			/>
		</div>
	);
}

export default FormSubmitComponent;
