'use client';
import { cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { SectionLabel } from '../../section-label';

const PLACEHOLDER_CENTERS = [
	{ name: 'IT Park Edu', city: 'Samarqand' },
	{ name: 'Bilim Sari', city: 'Buxoro' },
	{ name: 'Akademiya M', city: 'Andijon' },
	{ name: 'EduPro', city: 'Namangan' },
	{ name: 'Step IT', city: 'Toshkent' },
	{ name: 'CodeSchool', city: 'Samarqand' },
];

const TrustBand = () => {
	const { t } = useTranslation();

	return (
		<section
			id="trust-band"
			aria-label={t("Bizga ishongan o'quv markazlar")}
			className="relative border-border/60 border-y bg-muted/30 py-10 md:py-14"
		>
			<div className="mx-auto max-w-7xl px-4">
				<div className="mb-7 flex flex-col items-center gap-1 text-center">
					<SectionLabel tone="muted">
						{t("Bizga ishongan o'quv markazlar")}
					</SectionLabel>
				</div>

				<div className="group relative overflow-hidden">
					<div
						className="flex w-max animate-marquee-loop items-center gap-10 group-hover:[animation-play-state:paused] motion-reduce:[animation-play-state:paused] md:gap-16"
						style={{ '--duration': '34s' } as React.CSSProperties}
					>
						{[
							...PLACEHOLDER_CENTERS,
							...PLACEHOLDER_CENTERS,
							...PLACEHOLDER_CENTERS,
							...PLACEHOLDER_CENTERS,
						].map((center, i) => (
							<LogoMark
								key={`${center.name}-${i}`}
								{...center}
								className="shrink-0"
								aria-hidden={i >= PLACEHOLDER_CENTERS.length}
							/>
						))}
					</div>
					<div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-muted/30 to-transparent md:w-32" />
					<div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-muted/30 to-transparent md:w-32" />
				</div>
			</div>
		</section>
	);
};

function LogoMark({
	name,
	city,
	className,
	'aria-hidden': ariaHidden,
}: {
	name: string;
	city: string;
	className?: string;
	'aria-hidden'?: boolean;
}) {
	return (
		<div
			aria-hidden={ariaHidden}
			className={cn(
				'relative flex flex-col items-center gap-0.5 opacity-60 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0',
				className,
			)}
		>
			<span className="whitespace-nowrap font-semibold text-foreground/90 text-base tracking-tight md:text-lg">
				{name}
			</span>
			<span className="whitespace-nowrap font-mono text-[10px] text-muted-foreground uppercase tracking-[0.18em]">
				{city}
			</span>
		</div>
	);
}

export default TrustBand;
