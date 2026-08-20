'use client';
import { useTranslation } from 'react-i18next';
import { InView } from '../../in-view';
import { SectionLabel } from '../../section-label';
import { COMPANY_FACTS } from '../../../data/team';

/**
 * Narrative header for the `/about` page: who Edumon is, the 2025 pivot to a
 * product-focused startup, mission, and headline facts. Renders the human,
 * public "About Us" context Google's Start-tier review asks for.
 */
const AboutStory = () => {
	const { t } = useTranslation();

	const stats = [
		{ value: COMPANY_FACTS.foundedYear, label: t('about.stat.founded') },
		{ value: COMPANY_FACTS.centers, label: t('about.stat.centers') },
		{ value: COMPANY_FACTS.regions, label: t('about.stat.regions') },
	];

	return (
		<section>
			<InView
				variants={{
					hidden: { opacity: 0, y: 20 },
					visible: { opacity: 1, y: 0 },
				}}
				transition={{ duration: 0.6, ease: 'easeOut' }}
				once
			>
				<div className="mx-auto max-w-3xl text-center">
					<div className="flex justify-center">
						<SectionLabel>{t('about.eyebrow')}</SectionLabel>
					</div>
					<h1 className="mt-5 font-display font-semibold text-4xl tracking-[-0.025em] md:text-6xl md:leading-[1.02]">
						{t('about.title')}
					</h1>
					<p className="mt-6 text-balance font-medium text-lg text-muted-foreground md:text-xl md:leading-relaxed">
						{t('about.lead')}
					</p>
				</div>
			</InView>

			<InView
				variants={{
					hidden: { opacity: 0, y: 20 },
					visible: { opacity: 1, y: 0 },
				}}
				transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
				once
			>
				<div className="mx-auto mt-12 grid max-w-4xl gap-6 text-start md:grid-cols-2">
					<p className="text-base text-foreground/80 leading-relaxed md:text-lg">
						{t('about.body1')}
					</p>
					<p className="text-base text-foreground/80 leading-relaxed md:text-lg">
						{t('about.body2')}
					</p>
				</div>
			</InView>

			<InView
				variants={{
					hidden: { opacity: 0, y: 20 },
					visible: { opacity: 1, y: 0 },
				}}
				transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
				once
			>
				<dl className="mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-4">
					{stats.map((s) => (
						<div
							key={s.label}
							className="rounded-2xl border border-border/60 bg-gradient-to-br from-brand/[0.06] to-transparent px-4 py-6 text-center"
						>
							<dt className="sr-only">{s.label}</dt>
							<dd className="font-display font-semibold text-3xl text-foreground tracking-[-0.02em] md:text-5xl">
								{s.value}
							</dd>
							<p className="mt-2 font-mono text-[11px] text-muted-foreground uppercase tracking-[0.1em]">
								{s.label}
							</p>
						</div>
					))}
				</dl>
			</InView>
		</section>
	);
};

export default AboutStory;
