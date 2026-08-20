'use client';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { InView } from '../../in-view';
import { SectionLabel } from '../../section-label';
import { TEAM } from '../../../data/team';
import { TeamCard } from './team-card';

/**
 * Homepage "Jamoa / Team" section. Public, server-reachable, and linked from the
 * navbar + footer so Google's Start-tier verification crawler discovers it.
 * The richer narrative lives on `/about`; this is the discoverable teaser.
 */
const Team = ({ showAboutCta = true }: { showAboutCta?: boolean }) => {
	const { t } = useTranslation();

	return (
		<section id="team" className="scroll-mt-24" aria-label={t('team.title')}>
			<div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
				<div className="flex justify-center">
					<SectionLabel>{t('team.eyebrow')}</SectionLabel>
				</div>
				<h2 className="mt-4 font-display font-semibold text-3xl tracking-[-0.02em] md:text-5xl md:leading-[1.05]">
					{t('team.title')}
				</h2>
				<p className="mt-4 font-medium text-base text-muted-foreground md:text-lg">
					{t('team.subtitle')}
				</p>
			</div>

			<div className="mx-auto grid max-w-5xl gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
				{TEAM.map((member, i) => (
					<InView
						key={member.id}
						variants={{
							hidden: { opacity: 0, y: 24 },
							visible: { opacity: 1, y: 0 },
						}}
						transition={{ duration: 0.5, delay: i * 0.08, ease: 'easeOut' }}
						viewOptions={{ once: true, margin: '-80px' }}
						once
						className="h-full"
					>
						<TeamCard member={member} />
					</InView>
				))}
			</div>

			{showAboutCta && (
				<div className="mt-12 flex justify-center">
					<Link
						href="/about"
						className="group inline-flex items-center gap-1.5 rounded-full border border-border/70 px-5 py-2.5 font-semibold text-foreground text-sm transition-all hover:border-brand hover:text-brand"
					>
						{t('team.aboutCta')}
						<ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
					</Link>
				</div>
			)}
		</section>
	);
};

export default Team;
