import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { EventDetailsProps } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { CalendarDays, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

function getDuration(start?: string, end?: string): string | null {
	if (!start || !end) return null;
	const [sh, sm] = start.split(':').map(Number);
	const [eh, em] = end.split(':').map(Number);
	const mins = eh * 60 + em - (sh * 60 + sm);
	if (mins <= 0) return null;
	const h = Math.floor(mins / 60);
	const m = mins % 60;
	if (h && m) return `${h}h ${m}m`;
	if (h) return `${h} soat`;
	return `${m} daqiqa`;
}

const stagger = {
	hidden: {},
	show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const row = {
	hidden: { opacity: 0, y: 10 },
	show: { opacity: 1, y: 0, transition: { duration: 0.22, ease: 'easeOut' } },
};

export const EventDetailsModal: FC<EventDetailsProps> = ({
	isOpen,
	onOpenChange,
	eventData,
}) => {
	const { t } = useTranslation();

	if (!eventData) return null;

	const duration = getDuration(eventData.startTime, eventData.endTime);

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
				<motion.div
					variants={stagger}
					initial="hidden"
					animate="show"
					className="flex flex-col"
				>
					{/* ── Header ─────────────────────────────── */}
					<motion.div variants={row} className="flex">
						{/* Left accent rail */}
						<div className="w-[3px] shrink-0 self-stretch bg-primary rounded-tl-lg" />
						<div className="flex-1 px-5 pt-5 pb-4 pr-12">
							<DialogHeader>
								<DialogTitle className="font-semibold text-base leading-snug">
									<EllipsesText
										align="start"
										name={eventData.title}
										side="bottom"
										className="z-[100] max-w-[240px]"
									/>
								</DialogTitle>
								<DialogDescription className="flex items-center gap-1.5 text-xs mt-1 text-muted-foreground">
									<CalendarDays className="h-3 w-3 shrink-0" />
									{formatDateLocal(eventData.date)}
								</DialogDescription>
							</DialogHeader>
						</div>
					</motion.div>

					<div className="h-px bg-border" />

					{/* ── Time — the visual hero ──────────────── */}
					{eventData.startTime && (
						<motion.div variants={row} className="px-5 py-5">
							<p className="text-[0.6rem] font-semibold tracking-widest uppercase text-muted-foreground mb-3">
								{t('Dars vaqti')}
							</p>
							<div className="flex items-center gap-3">
								<span className="text-[2rem] font-bold tabular-nums leading-none tracking-tight text-foreground">
									{eventData.startTime}
								</span>

								{eventData.endTime && (
									<>
										<div className="flex flex-1 flex-col items-center gap-1.5">
											<div className="flex w-full items-center gap-1">
												<div className="h-px flex-1 bg-border" />
												<div className="h-1.5 w-1.5 rounded-full bg-primary/70" />
												<div className="h-px flex-1 bg-border" />
											</div>
											{duration && (
												<span className="text-[0.6rem] font-semibold uppercase tracking-wider text-muted-foreground">
													{duration}
												</span>
											)}
										</div>
										<span className="text-[2rem] font-bold tabular-nums leading-none tracking-tight text-foreground">
											{eventData.endTime}
										</span>
									</>
								)}
							</div>
						</motion.div>
					)}

					{/* ── Room ────────────────────────────────── */}
					{eventData.room && (
						<>
							<div className="h-px bg-border" />
							<motion.div variants={row} className="px-5 py-4">
								<p className="text-[0.6rem] font-semibold tracking-widest uppercase text-muted-foreground mb-2.5">
									{t('Xona')}
								</p>
								<span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium">
									<MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
									<EllipsesText
										name={eventData.room}
										className="max-w-[200px]"
										align="start"
										side="bottom"
									/>
								</span>
							</motion.div>
						</>
					)}
				</motion.div>
			</DialogContent>
		</Dialog>
	);
};
