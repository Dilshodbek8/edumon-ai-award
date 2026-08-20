'use client';
import { cn } from '@esm-front/shared-ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
	BellRing,
	BookOpenCheck,
	Building2,
	CheckCircle2,
	CreditCard,
	GraduationCap,
	type LucideIcon,
	MessageSquareText,
	Receipt,
	Sparkles,
	UserPlus,
	Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';

export interface ActivityEvent {
	icon: LucideIcon;
	tone: 'brand' | 'emerald' | 'amber' | 'sky';
	headline: string;
	meta: string;
}

/**
 * TODO(content): Replace these placeholders with real "wow" moments owners want
 * a visitor to see. Aim for 5-8 events spanning payments, attendance, AI work,
 * parent communication, and lead/CRM activity. Keep `headline` ≤ 42 chars and
 * `meta` ≤ 28 chars so they fit the pill at narrow widths.
 *
 * Tone guide:
 *   - emerald → money in (payments, refunds reconciled)
 *   - brand   → product magic (AI report, course generated)
 *   - sky     → communication (Telegram/SMS sent, parent replied)
 *   - amber   → attention needed (debt reminder, low attendance)
 */
/* Each list is one "station" of the dashboard machine. Tickers cycle their own
 * list, with desync'd intervals so the cards never pulse together. */

export const PAYMENT_EVENTS: ActivityEvent[] = [
	{
		icon: CreditCard,
		tone: 'emerald',
		headline: "Aziza K. — 450 000 so'm to'ladi",
		meta: 'IELTS · Chilonzor',
	},
	{
		icon: Building2,
		tone: 'emerald',
		headline: "Yunusobod filial: bugun 3.2M so'm",
		meta: "12 ta to'lov · jonli",
	},
	{
		icon: CreditCard,
		tone: 'emerald',
		headline: "Payme orqali 23 ta to'lov qabul qilindi",
		meta: "8.4M so'm · 5 daqiqada",
	},
	{
		icon: Wallet,
		tone: 'emerald',
		headline: "Ish haqi 14 o'qituvchiga hisoblandi",
		meta: 'Avgust · bir tugmada',
	},
	{
		icon: Receipt,
		tone: 'amber',
		headline: '23 qarzdorga eslatma yuborildi',
		meta: "Jami 6.8M so'm · SMS+TG",
	},
];

export const AI_EVENTS: ActivityEvent[] = [
	{
		icon: Sparkles,
		tone: 'brand',
		headline: 'AI 12 ta talaba hisobotini yozdi',
		meta: 'Hafta 4 · avtomatik',
	},
	{
		icon: BookOpenCheck,
		tone: 'brand',
		headline: 'AI 47 ta uy vazifani tekshirdi',
		meta: '8 daqiqada · avtomatik',
	},
	{
		icon: GraduationCap,
		tone: 'brand',
		headline: 'AI Speaking B2 testini yaratdi',
		meta: '20 ta savol · 90 soniyada',
	},
	{
		icon: Sparkles,
		tone: 'brand',
		headline: "AI 30 ta lug'at mashqi generatsiya qildi",
		meta: 'Kahoot uslubida · darrov',
	},
];

export const COMM_EVENTS: ActivityEvent[] = [
	{
		icon: BellRing,
		tone: 'sky',
		headline: 'Ota-onaga Telegram yetkazildi',
		meta: "To'lov eslatmasi · 47ta",
	},
	{
		icon: MessageSquareText,
		tone: 'sky',
		headline: "Dilshod ota: 'Ertaga to'layman'",
		meta: 'Telegram · 1 daqiqa avval',
	},
	{
		icon: CheckCircle2,
		tone: 'emerald',
		headline: 'Guruh IELTS-3: 18/20 keldi',
		meta: '14:30 · Yunusobod',
	},
	{
		icon: UserPlus,
		tone: 'amber',
		headline: "Yangi so'rov: Sardor — Speaking",
		meta: 'CRM · 2 daqiqa avval',
	},
];

const DEFAULT_EVENTS: ActivityEvent[] = [
	...PAYMENT_EVENTS,
	...AI_EVENTS,
	...COMM_EVENTS,
];

const TONE_CLASSES: Record<ActivityEvent['tone'], string> = {
	brand: 'bg-brand/10 text-brand',
	emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
	amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
	sky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
};

interface LiveActivityTickerProps {
	events?: ActivityEvent[];
	intervalMs?: number;
	className?: string;
	label?: string;
	startIndex?: number;
}

export function LiveActivityTicker({
	events = DEFAULT_EVENTS,
	intervalMs = 3500,
	className,
	label,
	startIndex = 0,
}: LiveActivityTickerProps) {
	const prefersReducedMotion = useReducedMotion();
	const [index, setIndex] = useState(startIndex % Math.max(events.length, 1));

	useEffect(() => {
		if (prefersReducedMotion || events.length < 2) return;
		const id = window.setInterval(() => {
			setIndex((i) => (i + 1) % events.length);
		}, intervalMs);
		return () => window.clearInterval(id);
	}, [events.length, intervalMs, prefersReducedMotion]);

	const current = events[index];
	const Icon = current.icon;

	return (
		<div
			className={cn(
				'pointer-events-none absolute z-30 flex items-center gap-2.5 rounded-2xl border border-border/60 bg-background/95 p-2.5 pr-3.5 shadow-xl backdrop-blur',
				className,
			)}
			aria-live="polite"
		>
			<div
				className={cn(
					'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
					TONE_CLASSES[current.tone],
				)}
			>
				<Icon className="h-4 w-4" />
			</div>
			<AnimatePresence mode="wait" initial={false}>
				<motion.div
					key={index}
					initial={
						prefersReducedMotion
							? { opacity: 1 }
							: { opacity: 0, y: 6, filter: 'blur(4px)' }
					}
					animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
					exit={
						prefersReducedMotion
							? { opacity: 0 }
							: { opacity: 0, y: -6, filter: 'blur(4px)' }
					}
					transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
					className="min-w-0"
				>
					{label && (
						<div className="font-mono text-[8px] text-muted-foreground/80 uppercase tracking-[0.18em]">
							{label}
						</div>
					)}
					<div className="truncate font-semibold text-xs leading-tight sm:text-sm">
						{current.headline}
					</div>
					<div className="truncate font-mono text-[9px] text-muted-foreground uppercase tracking-[0.14em]">
						{current.meta}
					</div>
				</motion.div>
			</AnimatePresence>
			<div className="ml-1 flex shrink-0 items-center gap-1">
				<span className="relative flex h-1.5 w-1.5">
					<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
					<span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
				</span>
			</div>
		</div>
	);
}
