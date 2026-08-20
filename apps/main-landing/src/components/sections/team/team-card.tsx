'use client';
import { ArrowUpRight, Linkedin } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TeamMember } from '../../../data/team';

function initials(name: string) {
	return name
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? '')
		.join('');
}

/**
 * Founder photo with a graceful initials fallback. Until a real photo file
 * exists at `member.photo`, the card shows a branded monogram instead of a
 * broken-image glyph — so the section looks deliberate even mid-setup.
 */
function Portrait({ member }: { member: TeamMember }) {
	const [failed, setFailed] = useState(false);
	const showImage = member.photo && !failed;

	return (
		<div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.25rem] border border-border/60 bg-gradient-to-br from-brand/12 via-muted/40 to-transparent">
			{showImage ? (
				// biome-ignore lint/performance/noImgElement: static /public headshot with an onError→initials fallback; next/image adds no value for a handful of small, fixed team photos
				<img
					src={member.photo}
					alt={member.name}
					loading="lazy"
					onError={() => setFailed(true)}
					className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
				/>
			) : (
				<div className="flex h-full w-full items-center justify-center">
					<span
						aria-hidden
						className="font-display text-5xl text-brand/70 tracking-[-0.02em] md:text-6xl"
					>
						{initials(member.name)}
					</span>
				</div>
			)}

			{/* dot texture, revealed on hover — matches the personas/pillars motif */}
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_hsl(var(--foreground)/0.06)_1px,_transparent_0)] opacity-0 [background-size:16px_16px] transition-opacity duration-300 group-hover:opacity-100"
			/>
			<div
				aria-hidden
				className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
			/>
		</div>
	);
}

export function TeamCard({ member }: { member: TeamMember }) {
	const { t } = useTranslation();

	return (
		<div className="group relative flex h-full flex-col gap-4">
			<Portrait member={member} />

			{member.founder && (
				<span className="-top-2.5 absolute left-3 z-10 inline-flex items-center rounded-full border border-brand bg-brand px-2.5 py-0.5 font-bold text-[10px] text-brand-foreground uppercase tracking-[0.14em] shadow-[0_4px_16px_-6px_hsl(var(--brand)/0.6)]">
					{t('team.founderBadge')}
				</span>
			)}

			<div className="flex flex-1 flex-col gap-1.5 px-0.5">
				<div className="flex items-start justify-between gap-3">
					<div>
						<h3 className="font-display text-xl leading-tight tracking-[-0.015em] md:text-[1.4rem]">
							{member.name}
						</h3>
						<p className="mt-0.5 font-mono text-[11px] text-brand uppercase tracking-[0.1em]">
							{member.role}
						</p>
					</div>
					<a
						href={member.linkedin}
						target="_blank"
						rel="noopener noreferrer me author"
						aria-label={`${member.name} — LinkedIn`}
						className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/70 text-foreground/70 transition-all hover:border-brand hover:bg-brand hover:text-brand-foreground"
					>
						<Linkedin className="h-4 w-4" />
					</a>
				</div>

				<p className="text-muted-foreground text-sm leading-relaxed">
					{t(member.bioKey)}
				</p>

				{member.location && (
					<p className="mt-0.5 text-foreground/45 text-xs">{member.location}</p>
				)}

				<a
					href={member.linkedin}
					target="_blank"
					rel="noopener noreferrer me author"
					className="group/cta mt-auto pt-2 inline-flex items-center gap-1 font-semibold text-foreground text-sm hover:text-brand"
				>
					{t('team.viewLinkedin')}
					<ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
				</a>
			</div>
		</div>
	);
}
