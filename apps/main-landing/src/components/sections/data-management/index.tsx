'use client';

import { Card, CardContent, cn, NumberTicker } from '@esm-front/shared-ui';
import {
	BanknoteIcon,
	CalendarCheck,
	TriangleAlert,
	Users,
} from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { InView } from '../../in-view';
import { SectionLabel } from '../../section-label';

const DataManagement = () => {
	const { t } = useTranslation();

	const metrics = useMemo(
		() => [
			{
				icon: Users,
				value: 847,
				label: t('Faol talabalar'),
				suffix: '',
				delta: '+24',
				deltaTone: 'positive' as const,
				footer: t('shu oy'),
			},
			{
				icon: BanknoteIcon,
				value: 124_500_000,
				label: t('Oylik daromad'),
				suffix: ' so‘m',
				delta: '+8.4%',
				deltaTone: 'positive' as const,
				footer: t('o‘tgan oydan'),
				big: true,
			},
			{
				icon: CalendarCheck,
				value: 92,
				label: t('Davomat ko‘rsatkichi'),
				suffix: '%',
				delta: '−1.2%',
				deltaTone: 'neutral' as const,
				footer: t('haftalik'),
			},
			{
				icon: TriangleAlert,
				value: 8_200_000,
				label: t('Qarzlar'),
				suffix: ' so‘m',
				delta: '12 ta talaba',
				deltaTone: 'warning' as const,
				footer: t('eslatma yuborildi'),
			},
		],
		[t],
	);

	return (
		<section
			id="data-management"
			className="scroll-mt-24 grid w-full gap-10 md:grid-cols-12 md:items-center md:gap-12"
		>
			<InView
				as="div"
				once
				variants={{
					hidden: { opacity: 0, x: -24 },
					visible: { opacity: 1, x: 0 },
				}}
				transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
				viewOptions={{ once: true, amount: 0.15 }}
				className="md:col-span-5 lg:col-span-4"
			>
				<SectionLabel>{t('Bosh sahifa')}</SectionLabel>
				<h2 className="mt-4 font-semibold text-3xl tracking-[-0.015em] md:text-4xl md:leading-[1.05] lg:text-5xl">
					{t('Markazingiz qaysi sonlar bilan yashaydi.')}
				</h2>
				<p className="mt-5 font-medium text-base text-muted-foreground leading-relaxed md:text-lg">
					{t(
						'Har kuni ertalab bitta ekranda — talaba, daromad, davomat, qarz. Boshqasi sizni bezovta qilmaydi.',
					)}
				</p>
			</InView>

			<div className="md:col-span-7 lg:col-span-8">
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					{metrics.map(
						(
							{ icon: Icon, value, label, suffix, delta, deltaTone, footer, big },
							i,
						) => (
							<InView
								as="div"
								key={label}
								once
								variants={{
									hidden: { opacity: 0, y: 16 },
									visible: { opacity: 1, y: 0 },
								}}
								transition={{
									duration: 0.5,
									delay: i * 0.08,
									ease: [0.16, 1, 0.3, 1],
								}}
								viewOptions={{ once: true, amount: 0.15 }}
							>
								<Card
									className={cn(
										'group relative h-full overflow-hidden rounded-2xl border border-border/60 bg-background transition-all duration-300 hover:border-foreground/30 hover:shadow-lg',
										big &&
											'sm:row-span-1 sm:bg-gradient-to-br sm:from-brand/[0.06] sm:via-background sm:to-background',
									)}
								>
									<CardContent className="flex flex-col gap-5 p-6">
										<div className="flex items-center justify-between">
											<div
												className={cn(
													'flex h-10 w-10 items-center justify-center rounded-xl',
													big
														? 'bg-brand text-brand-foreground'
														: 'bg-muted/60 text-foreground/70',
												)}
											>
												<Icon className="h-5 w-5" />
											</div>
											<span
												className={cn(
													'rounded-full px-2 py-0.5 font-mono text-[10px] tabular-nums',
													deltaTone === 'positive' &&
														'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
													deltaTone === 'neutral' && 'bg-muted text-muted-foreground',
													deltaTone === 'warning' &&
														'bg-amber-500/10 text-amber-600 dark:text-amber-400',
												)}
											>
												{delta}
											</span>
										</div>

										<div className="space-y-1">
											<div className="flex items-baseline gap-1">
												<NumberTicker
													className="font-semibold text-3xl tabular-nums tracking-[-0.01em] sm:text-4xl"
													value={value}
												/>
												{suffix && (
													<span className="font-mono font-medium text-base text-muted-foreground tabular-nums">
														{suffix}
													</span>
												)}
											</div>
											<div className="font-medium text-foreground/80 text-sm">{label}</div>
											<div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.14em]">
												{footer}
											</div>
										</div>
									</CardContent>
								</Card>
							</InView>
						),
					)}
				</div>
			</div>
		</section>
	);
};

export default DataManagement;
