'use client';
import { cn } from '@esm-front/shared-ui';
import { motion } from 'framer-motion';
import {
	Building2,
	Check,
	CheckCircle2,
	ChevronRight,
	Coins,
	CreditCard,
	Crown,
	FileText,
	Gamepad2,
	Instagram,
	ListChecks,
	type LucideIcon,
	MessageCircle,
	Send,
	Sparkles,
	Sprout,
	TrendingUp,
	Trophy,
	Users,
	Wand2,
	Zap,
} from 'lucide-react';
import { memo } from 'react';
import { CountUp } from '../../dynamics/count-up';

interface Props {
	variant: 'multi-branch' | 'ai-report' | 'parent-bot' | 'growth';
}

function PillarVisualImpl({ variant }: Props) {
	return (
		<div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-muted/40 via-background to-muted/20 p-6 md:p-8 lg:aspect-[5/4]">
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_hsl(var(--foreground)/0.06)_1px,_transparent_0)] [background-size:18px_18px]"
			/>
			{variant === 'multi-branch' && <MultiBranchVisual />}
			{variant === 'ai-report' && <AiReportVisual />}
			{variant === 'parent-bot' && <ParentBotVisual />}
			{variant === 'growth' && <GrowthVisual />}
		</div>
	);
}

const PillarVisual = memo(PillarVisualImpl);
PillarVisual.displayName = 'PillarVisual';
export default PillarVisual;

function MultiBranchVisual() {
	const branches = [
		{ name: 'Chilonzor', revenueM: 42.8, students: 312, changePct: 8 },
		{ name: 'Yunusobod', revenueM: 38.1, students: 287, changePct: 12 },
		{ name: "M. Ulug'bek", revenueM: 29.4, students: 196, changePct: 4 },
		{ name: 'Samarqand', revenueM: 14.2, students: 102, changePct: 22 },
	];
	const maxRev = 50;
	const totalRevenue = branches.reduce((s, b) => s + b.revenueM, 0);
	const totalStudents = branches.reduce((s, b) => s + b.students, 0);
	const avgGrowth = Math.round(
		branches.reduce((s, b) => s + b.changePct, 0) / branches.length,
	);

	const payments: {
		name: string;
		method: string;
		icon: LucideIcon;
		amount: string;
		time: string;
		tone: string;
	}[] = [
		{
			name: 'Aziza',
			method: 'Payme',
			icon: CreditCard,
			amount: '450k',
			time: '14:42',
			tone: 'text-sky-500 bg-sky-500/10',
		},
		{
			name: 'Bobur',
			method: 'Naqd',
			icon: Coins,
			amount: '300k',
			time: '14:38',
			tone: 'text-amber-500 bg-amber-500/10',
		},
	];

	return (
		<div className="relative flex h-full flex-col gap-2.5">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Building2 className="h-4 w-4 text-brand" />
					<span className="font-mono text-[11px] text-muted-foreground uppercase tracking-[0.18em]">
						4 ta filial · jonli
					</span>
				</div>
				<span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-500 tabular-nums">
					<span className="relative flex h-1.5 w-1.5">
						<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
						<span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
					</span>
					online
				</span>
			</div>

			<div className="grid grid-cols-3 gap-1.5">
				<KpiTile
					icon={Coins}
					label="Daromad"
					value={totalRevenue}
					decimals={1}
					suffix="M"
					tone="brand"
					delay={0.15}
				/>
				<KpiTile
					icon={Users}
					label="Talaba"
					value={totalStudents}
					tone="default"
					delay={0.25}
				/>
				<KpiTile
					icon={TrendingUp}
					label="O'sish"
					value={avgGrowth}
					prefix="+"
					suffix="%"
					tone="emerald"
					delay={0.35}
				/>
			</div>

			<motion.div
				initial={{ opacity: 0, y: 8 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
				className="relative overflow-hidden rounded-xl border border-border/80 bg-gradient-to-br from-background/95 via-background to-muted/30 p-3 backdrop-blur-sm"
			>
				<div
					aria-hidden
					className="-top-12 -right-10 pointer-events-none absolute h-28 w-28 rounded-full bg-brand/10 blur-3xl"
				/>
				<div className="relative flex items-center justify-between border-border/60 border-b pb-1.5">
					<span className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.18em]">
						Filial daromadi · oyiga
					</span>
					<span className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.14em]">
						so'm
					</span>
				</div>
				<div className="relative mt-1.5 flex flex-col gap-1.5">
					{branches.map((b, i) => {
						const pct = (b.revenueM / maxRev) * 100;
						const isLeader = i === 0;
						return (
							<motion.div
								key={b.name}
								initial={{ opacity: 0, x: -6 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{
									duration: 0.4,
									delay: 0.3 + i * 0.08,
									ease: [0.16, 1, 0.3, 1],
								}}
								className="flex items-center gap-2"
							>
								<span
									className={cn(
										'w-[68px] truncate font-semibold text-[11px]',
										isLeader && 'text-brand',
									)}
								>
									{b.name}
								</span>
								<div className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted/50">
									<motion.div
										initial={{ width: 0 }}
										animate={{ width: `${pct}%` }}
										transition={{
											duration: 1.2,
											delay: 0.4 + i * 0.08,
											ease: [0.16, 1, 0.3, 1],
										}}
										className={cn(
											'h-full rounded-full',
											isLeader
												? 'bg-gradient-to-r from-brand/70 to-brand'
												: 'bg-gradient-to-r from-foreground/25 to-foreground/45',
										)}
									/>
								</div>
								<span className="w-11 text-right font-mono font-semibold text-[10px] tabular-nums">
									<CountUp
										to={b.revenueM}
										decimals={1}
										duration={1.4}
										delay={0.5 + i * 0.08}
									/>
									M
								</span>
								<span className="inline-flex w-9 items-center justify-end gap-0.5 rounded-full bg-emerald-500/10 px-1 py-0.5 font-mono font-medium text-[9px] text-emerald-600 tabular-nums dark:text-emerald-400">
									+
									<CountUp to={b.changePct} duration={1.0} delay={0.6 + i * 0.08} />%
								</span>
							</motion.div>
						);
					})}
				</div>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 8 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
				className="flex flex-col gap-1 rounded-lg border border-border/80 bg-background/60 p-2 backdrop-blur-sm"
			>
				<div className="flex items-center gap-1.5 px-1">
					<Zap className="h-3 w-3 text-brand" />
					<span className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.18em]">
						To'lovlar oqimi
					</span>
					<span className="ml-auto inline-flex items-center gap-1 font-mono text-[9px] text-emerald-500">
						<span className="h-1 w-1 animate-pulse rounded-full bg-emerald-500" />
						jonli
					</span>
				</div>
				{payments.map((p, i) => {
					const Icon = p.icon;
					return (
						<motion.div
							key={`${p.name}-${p.time}`}
							initial={{ opacity: 0, y: 4 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{
								duration: 0.4,
								delay: 0.7 + i * 0.1,
								ease: [0.16, 1, 0.3, 1],
							}}
							className="flex items-center gap-1.5 rounded-md bg-background/80 px-1.5 py-1"
						>
							<span className="flex h-4 w-4 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-500">
								<Check className="h-2 w-2" strokeWidth={3} />
							</span>
							<span
								className={cn(
									'flex h-4 w-4 items-center justify-center rounded-md',
									p.tone,
								)}
							>
								<Icon className="h-2.5 w-2.5" />
							</span>
							<span className="font-semibold text-[10px]">{p.name}</span>
							<span className="font-mono text-[9px] text-muted-foreground">
								· {p.method}
							</span>
							<span className="ml-auto font-mono font-semibold text-[10px] tabular-nums">
								{p.amount}
							</span>
							<span className="font-mono text-[8px] text-muted-foreground tabular-nums">
								{p.time}
							</span>
						</motion.div>
					);
				})}
			</motion.div>
		</div>
	);
}

function KpiTile({
	icon: Icon,
	label,
	value,
	prefix,
	suffix,
	decimals,
	tone,
	delay,
}: {
	icon: LucideIcon;
	label: string;
	value: number;
	prefix?: string;
	suffix?: string;
	decimals?: number;
	tone: 'brand' | 'emerald' | 'default';
	delay: number;
}) {
	const toneClasses =
		tone === 'brand'
			? 'border-brand/25 bg-brand/5 text-brand'
			: tone === 'emerald'
				? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400'
				: 'border-border/80 bg-background/80 text-foreground';
	return (
		<motion.div
			initial={{ opacity: 0, y: 6 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
			className={cn(
				'flex flex-col gap-0.5 rounded-lg border px-2.5 py-2 backdrop-blur-sm',
				toneClasses,
			)}
		>
			<div className="flex items-center gap-1">
				<Icon className="h-3 w-3 opacity-80" />
				<span className="font-mono text-[8px] uppercase tracking-[0.16em] opacity-80">
					{label}
				</span>
			</div>
			<div className="font-mono font-semibold text-sm tabular-nums">
				{prefix}
				<CountUp
					to={value}
					decimals={decimals}
					duration={1.5}
					delay={delay + 0.1}
				/>
				{suffix}
			</div>
		</motion.div>
	);
}

function AiReportVisual() {
	const vocabPairs = [
		{ word: 'rapid', synonym: 'quick' },
		{ word: 'vivid', synonym: 'bright' },
	];
	const testProgress = 7;
	const testTotal = 10;

	return (
		<div className="relative flex h-full flex-col gap-2.5">
			<div className="flex items-center gap-2">
				<Sparkles className="h-4 w-4 text-brand" />
				<span className="font-mono text-[11px] text-muted-foreground uppercase tracking-[0.18em]">
					AI · ish jarayonida
				</span>
				<span className="ml-auto inline-flex items-center gap-1 rounded-full border border-brand/20 bg-brand/10 px-2 py-0.5 font-mono text-[10px] text-brand">
					<span className="relative flex h-1.5 w-1.5">
						<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-70" />
						<span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
					</span>
					3 vazifa
				</span>
			</div>

			<motion.div
				initial={{ opacity: 0, y: 8 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
				className="relative overflow-hidden rounded-xl border border-brand/25 bg-gradient-to-br from-brand/10 via-background/95 to-background/70 p-3.5 shadow-[0_1px_0_0_hsl(var(--background)/0.6)_inset] backdrop-blur-sm"
			>
				<div
					aria-hidden
					className="-top-14 -right-12 pointer-events-none absolute h-36 w-36 rounded-full bg-brand/15 blur-3xl"
				/>
				<div
					aria-hidden
					className="-bottom-16 -left-10 pointer-events-none absolute h-32 w-32 rounded-full bg-emerald-400/10 blur-3xl"
				/>
				<div className="relative flex items-center gap-2">
					<div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/15 text-brand ring-1 ring-brand/25">
						<FileText className="h-4 w-4" />
					</div>
					<div className="min-w-0">
						<div className="truncate font-semibold text-sm">
							Hisobot · Aziza Karimova
						</div>
						<div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.14em]">
							IELTS · Hafta 4
						</div>
					</div>
					<span className="ml-auto inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-mono font-semibold text-[11px] text-emerald-700 tabular-nums dark:text-emerald-300">
						7.0
						<ChevronRight className="h-3 w-3" />
						7.5
					</span>
				</div>
				<div className="relative mt-3 space-y-1.5">
					<TypingLine width="92%" />
					<TypingLine width="78%" delay="0.3s" />
					<TypingLine width="86%" delay="0.6s" />
					<TypingLine width="64%" delay="0.9s" />
				</div>
				<div className="relative mt-3 flex items-center gap-1.5">
					<span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
						Writing ↑
					</span>
					<span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-600 dark:text-amber-400">
						Listening — qayta ishlash
					</span>
				</div>
			</motion.div>

			<div className="grid flex-1 grid-cols-2 gap-2">
				<motion.div
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
					className="flex flex-col gap-1.5 rounded-lg border border-border/80 bg-background/80 p-2.5 backdrop-blur-sm"
				>
					<div className="flex items-center gap-1.5">
						<div className="flex h-5 w-5 items-center justify-center rounded-md bg-brand/10 text-brand">
							<ListChecks className="h-3 w-3" />
						</div>
						<span className="font-semibold text-[11px]">Test generatori</span>
					</div>
					<div className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.14em]">
						IELTS · Speaking
					</div>
					<div className="mt-auto flex items-center gap-0.5">
						{Array.from({ length: testTotal }).map((_, idx) => {
							const done = idx < testProgress;
							return (
								<motion.span
									key={`q-${idx}`}
									initial={{ opacity: 0, scale: 0.6 }}
									animate={{ opacity: 1, scale: 1 }}
									transition={{
										duration: 0.3,
										delay: 0.25 + idx * 0.06,
										ease: [0.16, 1, 0.3, 1],
									}}
									className={cn(
										'flex h-3.5 w-3.5 items-center justify-center rounded-sm',
										done
											? 'bg-emerald-500/15 text-emerald-500'
											: 'border border-border/80 border-dashed bg-muted/30',
									)}
								>
									{done && <Check className="h-2 w-2" strokeWidth={3} />}
								</motion.span>
							);
						})}
					</div>
					<div className="font-mono text-[9px] text-muted-foreground tabular-nums">
						<CountUp to={testProgress} duration={1.4} delay={0.4} />/{testTotal} savol
					</div>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
					className="relative flex flex-col gap-1.5 overflow-hidden rounded-lg border border-border/80 bg-background/80 p-2.5 backdrop-blur-sm"
				>
					<div
						aria-hidden
						className="-right-8 -top-8 pointer-events-none absolute h-20 w-20 rounded-full bg-brand/8 blur-2xl"
					/>
					<div className="relative flex items-center gap-1.5">
						<div className="flex h-5 w-5 items-center justify-center rounded-md bg-brand/10 text-brand">
							<Wand2 className="h-3 w-3" />
						</div>
						<span className="font-semibold text-[11px]">Lug'at o'yini</span>
					</div>
					<div className="relative font-mono text-[9px] text-muted-foreground uppercase tracking-[0.14em]">
						Kahoot · 12 so'z
					</div>
					<div className="relative mt-auto flex flex-col gap-1">
						{vocabPairs.map((w, i) => (
							<motion.div
								key={w.word}
								initial={{ opacity: 0, x: -6 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{
									duration: 0.4,
									delay: 0.4 + i * 0.12,
									ease: [0.16, 1, 0.3, 1],
								}}
								className="flex items-center gap-1 rounded-md border border-border/60 bg-muted/30 px-1.5 py-1 font-mono text-[10px]"
							>
								<span className="text-foreground/90">{w.word}</span>
								<ChevronRight className="h-2.5 w-2.5 text-muted-foreground" />
								<span className="font-semibold text-emerald-600 dark:text-emerald-400">
									{w.synonym}
								</span>
								<Sparkles className="ml-auto h-2.5 w-2.5 text-brand" />
							</motion.div>
						))}
					</div>
				</motion.div>
			</div>
		</div>
	);
}

function TypingLine({
	width,
	delay = '0s',
}: {
	width: string;
	delay?: string;
}) {
	return (
		<div
			className="h-2 rounded-full bg-foreground/10"
			style={{ width, animationDelay: delay }}
		/>
	);
}

function ParentBotVisual() {
	return (
		<div className="relative flex h-full items-center justify-center">
			<div className="relative w-full max-w-[260px] rounded-[28px] border border-border/80 bg-background/95 p-4 shadow-xl">
				<div className="mb-3 flex items-center justify-between">
					<div className="flex items-center gap-2">
						<div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white">
							<Send className="h-4 w-4" />
						</div>
						<div>
							<div className="font-semibold text-xs">Edumon Bot</div>
							<div className="font-mono text-[9px] text-muted-foreground">
								Telegram · onlayn
							</div>
						</div>
					</div>
					<MessageCircle className="h-4 w-4 text-muted-foreground" />
				</div>

				<div className="space-y-2">
					<BubbleIncoming>
						<div className="text-xs">
							📚 <strong>Aziza</strong> bugun darsda <strong>92%</strong> davomat
							ko'rsatdi.
						</div>
						<div className="mt-1 font-mono text-[9px] text-muted-foreground">
							14:42
						</div>
					</BubbleIncoming>
					<BubbleIncoming>
						<div className="flex items-center gap-1.5 text-xs">
							<CreditCard className="h-3 w-3 text-brand" />
							<span>
								To'lov vaqti: <strong>5 kun</strong>
							</span>
						</div>
						<div className="mt-0.5 font-mono text-[10px] tabular-nums">
							450 000 so'm · IELTS guruhi
						</div>
					</BubbleIncoming>
					<BubbleOutgoing>
						<div className="text-xs">Rahmat! Ertaga to'layman 🙏</div>
					</BubbleOutgoing>
				</div>
			</div>
		</div>
	);
}

function BubbleIncoming({ children }: { children: React.ReactNode }) {
	return (
		<div className="mr-8 rounded-2xl rounded-bl-sm bg-muted/80 px-3 py-2 text-foreground">
			{children}
		</div>
	);
}

function BubbleOutgoing({ children }: { children: React.ReactNode }) {
	return (
		<div className="ml-8 rounded-2xl rounded-br-sm bg-brand/90 px-3 py-2 text-white">
			{children}
		</div>
	);
}

function GrowthVisual() {
	const leaderboard = [
		{ name: 'Aziza K.', score: 920, coins: 50, rank: 1 },
		{ name: 'Dilnoza M.', score: 860, coins: 30, rank: 2 },
		{ name: 'Sardor T.', score: 740, coins: 20, rank: 3 },
	];
	const maxScore = 1000;

	const options = [
		{ label: 'slow', correct: false },
		{ label: 'quick', correct: true },
		{ label: 'heavy', correct: false },
		{ label: 'smart', correct: false },
	];

	const funnel = [
		{ label: 'Yangi', count: 12, tone: 'border-brand/40 bg-brand/5 text-brand' },
		{
			label: 'Suhbat',
			count: 5,
			tone:
				'border-amber-500/40 bg-amber-500/5 text-amber-600 dark:text-amber-400',
		},
		{
			label: "Ro'yxat",
			count: 3,
			tone:
				'border-emerald-500/40 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400',
		},
	];

	return (
		<div className="relative flex h-full flex-col gap-3">
			<div className="flex items-center gap-2">
				<Gamepad2 className="h-4 w-4 text-brand" />
				<span className="font-mono text-[11px] text-muted-foreground uppercase tracking-[0.18em]">
					Vocabulary Sprint · jonli
				</span>
				<span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
					<span className="relative flex h-1.5 w-1.5">
						<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
						<span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
					</span>
					<CountUp to={24} duration={1.2} delay={0.2} />
					/30
				</span>
			</div>

			<motion.div
				initial={{ opacity: 0, y: 8 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
				className="relative overflow-hidden rounded-xl border border-brand/25 bg-gradient-to-br from-brand/10 via-background/95 to-background/70 p-3.5 shadow-[0_1px_0_0_hsl(var(--background)/0.6)_inset] backdrop-blur-sm"
			>
				<div
					aria-hidden
					className="-top-14 -right-14 pointer-events-none absolute h-36 w-36 rounded-full bg-brand/15 blur-3xl"
				/>
				<div
					aria-hidden
					className="-bottom-14 -left-14 pointer-events-none absolute h-32 w-32 rounded-full bg-amber-400/10 blur-3xl"
				/>
				<div className="relative flex items-center justify-between">
					<span className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.18em]">
						Savol 4 / 10
					</span>
					<span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono font-semibold text-[10px] text-amber-600 dark:text-amber-400">
						<Zap className="h-2.5 w-2.5" />
						+50 tanga
					</span>
				</div>
				<div className="relative mt-2 font-semibold text-sm md:text-base">
					<span className="text-muted-foreground">"rapid"</span> — sinonimi?
				</div>
				<div className="relative mt-2.5 grid grid-cols-2 gap-1.5">
					{options.map((opt, i) => (
						<motion.div
							key={opt.label}
							initial={{ opacity: 0, y: 4 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{
								duration: 0.35,
								delay: 0.2 + i * 0.08,
								ease: [0.16, 1, 0.3, 1],
							}}
							className={cn(
								'flex items-center justify-between rounded-md border px-2 py-1.5 font-mono text-[11px]',
								opt.correct
									? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
									: 'border-border/70 bg-background/60 text-muted-foreground',
							)}
						>
							<span>
								{String.fromCharCode(65 + i)}. {opt.label}
							</span>
							{opt.correct && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
						</motion.div>
					))}
				</div>
			</motion.div>

			<div className="rounded-lg border border-border/80 bg-background/80 p-2.5 backdrop-blur-sm">
				<div className="mb-2 flex items-center gap-1.5">
					<Trophy className="h-3 w-3 text-amber-500" />
					<span className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.18em]">
						Liderlar
					</span>
					<span className="ml-auto inline-flex items-center gap-0.5 font-mono text-[9px] text-muted-foreground tabular-nums">
						<Coins className="h-2.5 w-2.5 text-amber-500" />
						jami <CountUp to={100} duration={1.4} delay={0.7} />
					</span>
				</div>
				<div className="flex flex-col gap-1.5">
					{leaderboard.map((p, i) => {
						const pct = (p.score / maxScore) * 100;
						const rankTone =
							p.rank === 1
								? 'bg-amber-400/25 text-amber-600 ring-1 ring-amber-400/40 dark:text-amber-400'
								: p.rank === 2
									? 'bg-zinc-300/30 text-zinc-600 dark:text-zinc-300'
									: 'bg-orange-400/20 text-orange-600 dark:text-orange-400';
						const barTone =
							p.rank === 1
								? 'bg-gradient-to-r from-amber-400 to-amber-500'
								: p.rank === 2
									? 'bg-gradient-to-r from-zinc-400 to-zinc-500'
									: 'bg-gradient-to-r from-orange-400 to-orange-500';
						return (
							<motion.div
								key={p.name}
								initial={{ opacity: 0, x: -8 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{
									duration: 0.4,
									delay: 0.15 + i * 0.1,
									ease: [0.16, 1, 0.3, 1],
								}}
								className="flex items-center gap-2"
							>
								<span
									className={cn(
										'relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono font-semibold text-[10px]',
										rankTone,
									)}
								>
									{p.rank === 1 ? <Crown className="h-3 w-3" /> : p.rank}
								</span>
								<div className="min-w-0 flex-1">
									<div className="flex items-center justify-between text-[11px]">
										<span className="truncate font-semibold">{p.name}</span>
										<span className="font-mono tabular-nums text-muted-foreground">
											<CountUp to={p.score} duration={1.4} delay={0.3 + i * 0.1} />
										</span>
									</div>
									<div className="mt-1 h-1 overflow-hidden rounded-full bg-muted/60">
										<motion.div
											initial={{ width: 0 }}
											animate={{ width: `${pct}%` }}
											transition={{
												duration: 1.2,
												delay: 0.4 + i * 0.1,
												ease: [0.16, 1, 0.3, 1],
											}}
											className={cn('h-full rounded-full', barTone)}
										/>
									</div>
								</div>
								<span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-brand/10 px-1.5 py-0.5 font-mono font-semibold text-[10px] text-brand tabular-nums">
									+<CountUp to={p.coins} duration={1.0} delay={0.5 + i * 0.1} />
									<Coins className="h-2.5 w-2.5" />
								</span>
							</motion.div>
						);
					})}
				</div>
			</div>

			<div className="flex items-center gap-2 rounded-lg border border-border/80 bg-background/60 p-2.5 backdrop-blur-sm">
				<div className="flex flex-col gap-1">
					<span className="font-mono text-[9px] text-muted-foreground uppercase tracking-[0.18em]">
						Lead oqimi
					</span>
					<div className="flex items-center gap-1">
						<span className="rounded-md bg-rose-500/10 p-1 text-rose-500">
							<Instagram className="h-3 w-3" />
						</span>
						<span className="rounded-md bg-sky-500/10 p-1 text-sky-500">
							<Send className="h-3 w-3" />
						</span>
						<span className="rounded-md bg-emerald-500/10 p-1 text-emerald-500">
							<Sprout className="h-3 w-3" />
						</span>
					</div>
				</div>
				<ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
				<div className="grid flex-1 grid-cols-3 gap-1">
					{funnel.map((c, ci) => (
						<motion.div
							key={c.label}
							initial={{ opacity: 0, y: 4 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{
								duration: 0.4,
								delay: 0.5 + ci * 0.08,
								ease: [0.16, 1, 0.3, 1],
							}}
							className={cn(
								'flex items-center justify-between rounded-md border px-1.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em]',
								c.tone,
							)}
						>
							<span>{c.label}</span>
							<span className="font-semibold tabular-nums">
								<CountUp to={c.count} duration={1.2} delay={0.6 + ci * 0.08} />
							</span>
						</motion.div>
					))}
				</div>
			</div>
		</div>
	);
}
