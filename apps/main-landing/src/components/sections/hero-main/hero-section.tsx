'use client';
import { buttonVariants, cn } from '@esm-front/shared-ui';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CalendarCheck, LogIn, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { CountUp } from '../../dynamics/count-up';
import { FloatingOrbs } from '../../dynamics/floating-orbs';
import {
	AI_EVENTS,
	COMM_EVENTS,
	LiveActivityTicker,
	PAYMENT_EVENTS,
} from '../../dynamics/live-activity-ticker';
import { TiltCard } from '../../dynamics/tilt-card';
import Glow from './glow';
import { Mockup } from './mock-up';

const headlineEase = [0.16, 1, 0.3, 1] as const;

export default function Hero() {
	const { t } = useTranslation();
	const prefersReducedMotion = useReducedMotion();

	const wordsBefore = t("Ta'lim markazingiz uchun").split(' ');
	const wordsAfter = t('davri tugadi.').split(' ');

	return (
		<section
			id="home"
			className="relative overflow-hidden bg-background text-foreground"
		>
			<FloatingOrbs />

			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_hsl(var(--foreground)/0.08)_1px,_transparent_0)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_top,_black_30%,_transparent_70%)]"
			/>

			<div className="relative mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 pt-28 pb-12 md:gap-20 md:pt-36 md:pb-24 lg:gap-24 lg:pt-40">
				<div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-7 text-center">
					<motion.div
						initial={{ opacity: 0, y: -8 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, ease: headlineEase }}
						className="inline-flex items-center gap-2.5 rounded-full border border-border/80 bg-background/60 px-4 py-1.5 backdrop-blur-sm"
					>
						<span className="relative flex h-2 w-2">
							<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
							<span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
						</span>
						<span className="font-medium text-foreground text-xs sm:text-sm">
							{t("80+ markaz Edumon'ga o'tdi")}
						</span>
						<span className="hidden text-muted-foreground text-xs sm:inline sm:text-sm">
							<MapPin className="-mt-0.5 mr-1 inline-block h-3.5 w-3.5" />
							Toshkent · Samarqand · Buxoro
						</span>
					</motion.div>

					<h1
						suppressHydrationWarning
						className={cn(
							'max-w-4xl text-[clamp(2.5rem,5.5vw+0.75rem,5.75rem)]',
							'text-balance text-foreground leading-[1.02]',
						)}
					>
						<RevealWords words={wordsBefore} delayBase={0.05} />{' '}
						<span className="relative inline-block whitespace-nowrap align-baseline">
							<motion.span
								initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
								animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
								transition={{
									duration: 0.55,
									delay: 0.28,
									ease: headlineEase,
								}}
								className="relative inline-block font-light text-muted-foreground/70"
							>
								{t('Excel')}
								<motion.span
									aria-hidden
									initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
									animate={{ scaleX: 1 }}
									transition={{
										duration: 0.55,
										delay: 0.6,
										ease: headlineEase,
									}}
									style={{ transformOrigin: 'left center' }}
									className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-brand"
								/>
							</motion.span>
						</span>{' '}
						<RevealWords words={wordsAfter} delayBase={0.32} />
					</h1>

					<motion.p
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.6, delay: 0.5, ease: headlineEase }}
						className="max-w-2xl text-balance font-medium text-base text-muted-foreground leading-[1.55] sm:text-lg md:text-xl"
					>
						{t(
							"Telegram guruhlari, Excel jadvallari, qog'oz daftarlar — endi kerak emas. To'lovlar, davomat, ish haqi va ota-onalar bilan aloqa bitta tizimda.",
						)}
					</motion.p>

					<motion.div
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, delay: 0.62, ease: headlineEase }}
						className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-3"
					>
						<Link
							className={cn(
								buttonVariants({ variant: 'default', size: 'lg' }),
								'group rounded-full px-7 shadow-lg shadow-brand/20 transition-shadow hover:shadow-brand/40',
							)}
							href="/book-demo"
						>
							{t('Bepul demo — 30 daqiqa')}
							<ArrowUpRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
						</Link>

						<Link
							className={cn(
								'group flex items-center gap-2 rounded-full px-6 font-semibold text-foreground/80 text-sm transition-colors hover:text-foreground',
							)}
							href="https://platform.edumon.uz"
						>
							<LogIn size={ACTIONS_ICON_SIZE} />
							{t('Tizimga kirish')}
						</Link>
					</motion.div>

					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.6, delay: 0.75 }}
						className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-muted-foreground text-xs sm:text-sm"
					>
						<span className="inline-flex items-center gap-1.5">
							<CalendarCheck className="h-3.5 w-3.5 text-brand" />
							{t('Markazingizda 30 daqiqalik uchrashuv')}
						</span>
						<span className="hidden h-1 w-1 rounded-full bg-border sm:inline-block" />
						<span>{t("Excel'ingizni biz ko'chiramiz")}</span>
						<span className="hidden h-1 w-1 rounded-full bg-border sm:inline-block" />
						<span>{t("Demo'dan keyin majburiyat yo'q")}</span>
					</motion.div>
				</div>

				<motion.div
					initial={{ opacity: 0, y: 24 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.7, delay: 0.3, ease: headlineEase }}
					className="relative z-10 mx-auto w-full max-w-6xl"
				>
					<div className="-translate-x-1/2 -top-12 absolute left-1/2 hidden h-px w-[120%] bg-gradient-to-r from-transparent via-border to-transparent md:block" />

					<TiltCard className="relative pb-10 md:pb-0" max={5} scale={1.005}>
						<Mockup
							className={cn(
								'relative overflow-hidden rounded-2xl border border-border/60',
								'shadow-[0_40px_80px_-20px_hsl(var(--brand)/0.25)] dark:shadow-[0_40px_80px_-20px_hsl(var(--brand)/0.4)]',
							)}
						>
							<div className="absolute inset-x-0 top-0 z-10 flex h-9 items-center gap-1.5 border-border/60 border-b bg-muted/40 px-4 backdrop-blur-md">
								<span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
								<span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
								<span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
								<span className="ml-3 hidden font-mono text-[11px] text-muted-foreground sm:inline">
									platform.edumon.uz/dashboard
								</span>
							</div>
							<Image
								alt={t('Edumon dashboard preview')}
								src="/images/dashboard.png"
								width={1600}
								height={900}
								sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1280px"
								className="h-auto w-full object-cover pt-9"
								priority
								fetchPriority="high"
							/>
						</Mockup>

						<motion.div
							initial={{ opacity: 0, y: -10, rotate: 0 }}
							animate={{ opacity: 1, y: 0, rotate: 4 }}
							transition={{
								duration: 0.6,
								delay: 0.75,
								ease: headlineEase,
							}}
							className="-right-4 -top-6 absolute z-20 hidden rounded-xl border border-border/60 bg-background/95 p-2.5 shadow-xl backdrop-blur md:block lg:-right-8 lg:-top-8"
							style={{ transform: 'translateZ(40px)' }}
						>
							<div className="flex items-center gap-2.5">
								<div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand">
									<svg
										viewBox="0 0 24 24"
										className="h-4 w-4"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
									>
										<title>{t('Bu oy davomati')}</title>
										<path d="M22 12h-4l-3 9L9 3l-3 9H2" />
									</svg>
								</div>
								<div>
									<div className="font-mono font-semibold text-sm tabular-nums">
										+
										<CountUp to={12.4} decimals={1} duration={1.4} delay={1.1} />%
									</div>
									<div className="text-[9px] text-muted-foreground uppercase tracking-wider">
										{t('Bu oy davomati')}
									</div>
								</div>
							</div>
						</motion.div>

						<motion.div
							initial={{ opacity: 0, y: 10, rotate: 0 }}
							animate={{ opacity: 1, y: 0, rotate: -3 }}
							transition={{
								duration: 0.6,
								delay: 0.85,
								ease: headlineEase,
							}}
							className="-bottom-5 -left-5 absolute z-20 hidden rounded-xl border border-border/60 bg-background/95 p-2.5 shadow-xl backdrop-blur md:block lg:-bottom-7 lg:-left-9"
							style={{ transform: 'translateZ(40px)' }}
						>
							<div className="flex items-center gap-2.5">
								<div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
									<svg
										viewBox="0 0 24 24"
										className="h-4 w-4"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
									>
										<title>{t('Oylik daromad · so‘m')}</title>
										<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
									</svg>
								</div>
								<div>
									<div className="font-mono font-semibold text-sm tabular-nums">
										<CountUp to={124500000} duration={2.0} delay={1.3} />
									</div>
									<div className="text-[9px] text-muted-foreground uppercase tracking-wider">
										{t('Oylik daromad · so‘m')}
									</div>
								</div>
							</div>
						</motion.div>

						<motion.div
							initial={{ opacity: 0, x: -20, rotate: 0 }}
							animate={{ opacity: 1, x: 0, rotate: -3 }}
							transition={{ duration: 0.6, delay: 0.95, ease: headlineEase }}
							className="-left-6 -top-7 absolute z-20 hidden w-[230px] md:flex lg:-left-12 lg:-top-10 lg:w-[260px]"
							style={{ transform: 'translateZ(40px)' }}
						>
							<LiveActivityTicker
								className="static w-full"
								events={AI_EVENTS}
								label={t('AI ish stansiyasi')}
								intervalMs={4200}
								startIndex={0}
							/>
						</motion.div>

						<motion.div
							initial={{ opacity: 0, x: 20, rotate: 0 }}
							animate={{ opacity: 1, x: 0, rotate: 2 }}
							transition={{ duration: 0.6, delay: 1.05, ease: headlineEase }}
							className="-right-6 absolute top-[42%] z-20 hidden w-[230px] md:flex lg:-right-14 lg:w-[260px]"
							style={{ transform: 'translateZ(40px)' }}
						>
							<LiveActivityTicker
								className="static w-full"
								events={PAYMENT_EVENTS}
								label={t("To'lovlar oqimi")}
								intervalMs={3500}
								startIndex={1}
							/>
						</motion.div>

						<motion.div
							initial={{ opacity: 0, y: 20, rotate: 0 }}
							animate={{ opacity: 1, y: 0, rotate: -2 }}
							transition={{ duration: 0.6, delay: 1.15, ease: headlineEase }}
							className="-bottom-7 -right-3 absolute z-20 hidden w-[230px] md:flex lg:-bottom-9 lg:-right-10 lg:w-[260px]"
							style={{ transform: 'translateZ(40px)' }}
						>
							<LiveActivityTicker
								className="static w-full"
								events={COMM_EVENTS}
								label={t('Aloqa stansiyasi')}
								intervalMs={5000}
								startIndex={2}
							/>
						</motion.div>
					</TiltCard>
				</motion.div>
			</div>

			<div className="pointer-events-none absolute inset-0 overflow-hidden">
				<Glow variant="above" className="opacity-60" />
			</div>
		</section>
	);
}

function RevealWords({
	words,
	delayBase,
	italic = false,
}: {
	words: string[];
	delayBase: number;
	italic?: boolean;
}) {
	const prefersReducedMotion = useReducedMotion();
	if (prefersReducedMotion)
		return (
			<span className={italic ? 'font-display-italic' : undefined}>
				{words.join(' ')}
			</span>
		);
	return (
		<>
			{words.map((word, i) => (
				<motion.span
					key={`${word}-${i}`}
					initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
					animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
					transition={{
						duration: 0.55,
						delay: delayBase + i * 0.045,
						ease: headlineEase,
					}}
					className={cn('inline-block', italic && 'font-display-italic')}
				>
					{word}
					{i < words.length - 1 && <>&nbsp;</>}
				</motion.span>
			))}
		</>
	);
}
