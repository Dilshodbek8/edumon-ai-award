import { useFormControllerGetOne } from '@esm-front/shared';
import { DynamicBreadcrumbs, Loader } from '@esm-front/shared-ui';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import type { FormResponse } from '@esm-front/shared/types';
import { Activity, Eye, Send, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import FormLinkShare from './_components/FormLinkShare';
import { PublishSwitcher } from './_components/PublishSwitcher';
import { StatsCard } from './_components/StatsCard';
import SubmissionsTable from './_components/SubmissionTable';
import { getConversionRate } from './utils/getConversionRate';

function FormDetailPage() {
	const params = useParams<{ id: string }>();
	const { t } = useTranslation();

	const { data: form, isLoading } = useFormControllerGetOne<FormResponse>(
		`${params.id}`,
		{
			query: {
				enabled: !!params.id,
				queryKey: ['builder', { id: params.id }],
			},
		},
	);

	if (isLoading) {
		return (
			<div className="flex h-screen w-full items-center justify-center">
				<Loader />
			</div>
		);
	}

	const visits = form?.visits ?? 0;
	const submissions = form?.submissions ?? 0;
	const submissionsCount = form?.form_submissions?.length ?? submissions;

	const formTypeLabel =
		form?.type === DynamicFormTypeEnum.LEAD_CUSTOM
			? t('Maxsus')
			: form?.type === DynamicFormTypeEnum.LEAD_STANDART
				? t('Standart')
				: '—';

	return (
		<div className="min-h-full bg-muted/30">
			{/* hairline top bar with breadcrumb */}
			<div className="border-b border-border/70 bg-background">
				<div className="mx-auto max-w-[1400px] px-6 py-4">
					<DynamicBreadcrumbs
						items={[
							{
								title: t('Dinamik shakllar'),
								link: '/dynamic-page-form',
							},
							{
								title: t('Shakl tafsilotlari'),
								link: `/dynamic-page-form/${form?.id}`,
							},
						]}
					/>
				</div>
			</div>

			<div className="mx-auto max-w-[1400px] px-6">
				{/* MASTHEAD */}
				<header className="relative grid gap-10 border-b border-border/70 py-12 lg:grid-cols-12 lg:gap-8">
					{/* editorial column */}
					<div className="relative lg:col-span-8">
						<div className="mb-5 flex items-center gap-3">
							<span aria-hidden className="h-[1px] w-8 bg-foreground/60" />
							<span className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
								{t('Shakl tafsilotlari')} · No.
								<span className="ml-1 text-foreground/80">{form?.id?.slice(0, 6)}</span>
							</span>
						</div>

						<h1 className="font-serif text-[2.75rem] leading-[1.05] tracking-tight text-foreground sm:text-[3.25rem] lg:text-[3.75rem]">
							{form?.name}
						</h1>

						{form?.description && (
							<p className="mt-6 max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">
								{form?.description}
							</p>
						)}

						{/* toolbar */}
						<div className="mt-10">
							<FormLinkShare type={form?.type!} form={form!} />
						</div>
					</div>

					{/* status rail */}
					<aside className="relative flex flex-col gap-6 lg:col-span-4 lg:border-l lg:border-border/70 lg:pl-8">
						<div className="flex items-center justify-between">
							<span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
								{t('Holat')}
							</span>
							<PublishSwitcher form={form!} />
						</div>

						<dl className="grid grid-cols-2 gap-y-5 gap-x-4">
							<div className="flex flex-col gap-1">
								<dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground">
									{t('Turi')}
								</dt>
								<dd className="truncate text-[13px] font-medium">{formTypeLabel}</dd>
							</div>
							<div className="flex flex-col gap-1">
								<dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground">
									{t('Yaratilgan')}
								</dt>
								<dd className="truncate text-[13px] font-medium tabular-nums">
									{form?.created_at
										? new Date(form.created_at).toLocaleDateString()
										: '—'}
								</dd>
							</div>
							<div className="flex flex-col gap-1">
								<dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground">
									{t('Tashriflar')}
								</dt>
								<dd className="truncate text-[13px] font-medium tabular-nums">
									{visits}
								</dd>
							</div>
							<div className="flex flex-col gap-1">
								<dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground">
									{t('Javoblar')}
								</dt>
								<dd className="truncate text-[13px] font-medium tabular-nums">
									{submissionsCount}
								</dd>
							</div>
						</dl>
					</aside>
				</header>

				{/* STATS BLOCK */}
				<section className="py-10">
					<div className="mb-6 flex items-end justify-between">
						<div>
							<span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
								§ {t('Statistika')}
							</span>
							<h2 className="mt-1 font-serif text-2xl tracking-tight">
								{t('Umumiy ko‘rsatkichlar')}
							</h2>
						</div>
					</div>

					<div className="grid grid-cols-1 gap-0 overflow-hidden rounded-none border border-border/70 md:grid-cols-2 lg:grid-cols-3 [&>*:not(:last-child)]:border-r-0 md:[&>*:not(:last-child)]:border-r md:[&>*:not(:last-child)]:border-border/70 [&>*]:border-b md:[&>*]:border-b-0 [&>*:not(:last-child)]:border-b">
						<StatsCard
							eyebrow="01"
							title={t('Jami Tashriflar')}
							icon={<Eye className="text-amber-600 dark:text-amber-400" />}
							helperText={t('Siz yaratgan form surovnomalarga tashriflar soni')}
							value={visits.toString()}
							loading={false}
							accent="amber"
							className="border-none"
						/>
						<StatsCard
							eyebrow="02"
							title={t('Topshirilgan surovnomalar soni')}
							icon={<Send className="text-emerald-600 dark:text-emerald-400" />}
							helperText={t('Sizning formangizdan topshirilgan surovnomalar soni')}
							value={submissions.toString()}
							loading={false}
							accent="moss"
							className="border-none"
						/>
						<StatsCard
							eyebrow="03"
							title={t('Konversiya koeffitsienti')}
							icon={<Activity className="text-rose-600 dark:text-rose-400" />}
							helperText={t('Tashriflardan to‘ldirilgan shakllarga nisbati')}
							value={getConversionRate(visits, submissions)}
							loading={false}
							accent="plum"
							className="border-none"
						/>
					</div>
				</section>

				{/* SUBMISSIONS LEDGER */}
				<section className="pb-16">
					<div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-t border-border/70 pt-8">
						<div>
							<h2 className="flex items-center gap-3 font-serif text-2xl tracking-tight">
								{t('Topshirilgan shakllar')}
								<span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-foreground px-2 font-mono text-[10.5px] font-medium text-background tabular-nums">
									{submissionsCount}
								</span>
							</h2>
						</div>
						<span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted-foreground">
							<Sparkles className="h-3 w-3" />
							{t('Real vaqtda yangilanadi')}
						</span>
					</div>

					<SubmissionsTable form={form!} />
				</section>
			</div>
		</div>
	);
}

export default FormDetailPage;
