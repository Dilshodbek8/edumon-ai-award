'use client';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { CalendarCheck2, Clock3, FileUp, Rocket } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { InView } from '../../in-view';
import { SectionLabel } from '../../section-label';

const HowItWorks = () => {
	const { t } = useTranslation();

	const steps = [
		{
			n: '01',
			icon: CalendarCheck2,
			title: t('Demo band qiling'),
			body: t(
				'30 daqiqalik uchrashuv markazingizda. Menejerimiz keladi, ehtiyojlaringizni eshitadi va Edumon‘ni jonli ko‘rsatadi.',
			),
			meta: t('30 daqiqa · markazingizda'),
		},
		{
			n: '02',
			icon: FileUp,
			title: t('Markazingizni 30 daqiqada o‘rnatamiz'),
			body: t(
				'Excel, Google Sheets yoki boshqa tizimdan ma‘lumotlarni biz import qilamiz: talaba ro‘yxati, jadval, o‘qituvchilar.',
			),
			meta: t('30 daqiqa · siz ishtirok etmaysiz'),
		},
		{
			n: '03',
			icon: Rocket,
			title: t('Komanda darslarni boshlaydi'),
			body: t(
				'Birinchi haftada to‘liq qo‘llab-quvvatlash, shaxsiy menejer va o‘qituvchilar uchun 20 daqiqalik trening.',
			),
			meta: t('1-haftada to‘liq ishga tushadi'),
		},
	];

	return (
		<section
			id="how-it-works"
			aria-label={t('Qanday ishlaydi')}
			className="scroll-mt-24"
		>
			<div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
				<SectionLabel>{t('Qanday ishlaydi')}</SectionLabel>
				<h2 className="mt-4 font-semibold text-3xl tracking-[-0.015em] md:text-5xl md:leading-[1.05]">
					{t('Uch qadamda Excel‘dan chiqasiz.')}
				</h2>
				<p className="mt-4 font-medium text-base text-muted-foreground md:text-lg">
					{t('Migratsiyani biz qilamiz. Siz dars berishni davom ettirasiz.')}
				</p>
			</div>

			<div className="relative grid gap-6 md:grid-cols-3 md:gap-4">
				<ConnectorPath />

				{steps.map((step, i) => {
					const Icon = step.icon;
					return (
						<InView
							key={step.n}
							as="div"
							once
							variants={{
								hidden: { opacity: 0, y: 16 },
								visible: { opacity: 1, y: 0 },
							}}
							transition={{
								duration: 0.5,
								delay: 0.08 + i * 0.08,
								ease: [0.16, 1, 0.3, 1],
							}}
							viewOptions={{ once: true, amount: 0.15 }}
							className="group relative z-10 flex flex-col items-start gap-4 rounded-2xl border border-border/60 bg-background p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-lg hover:shadow-brand/10 md:p-7"
						>
							<div className="flex w-full items-center justify-between">
								<div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-md shadow-brand/30 transition-transform duration-300 group-hover:scale-110">
									<Icon className="h-5 w-5" />
									<span className="absolute inset-0 -z-10 rounded-xl bg-brand opacity-50 blur-md transition-opacity duration-300 group-hover:opacity-80" />
								</div>
								<span className="font-mono font-semibold text-3xl text-brand/20 tabular-nums transition-colors duration-300 group-hover:text-brand/40">
									{step.n}
								</span>
							</div>

							<h3 className="font-semibold text-lg leading-snug md:text-xl">
								{step.title}
							</h3>
							<p className="text-muted-foreground text-sm leading-relaxed md:text-base">
								{step.body}
							</p>
							<span className="mt-auto inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 font-mono text-[10px] text-muted-foreground uppercase tracking-[0.14em]">
								<Clock3 className="h-3 w-3" />
								{step.meta}
							</span>
						</InView>
					);
				})}
			</div>

			<p className="mx-auto mt-8 max-w-2xl text-center text-muted-foreground text-sm">
				{t(
					'O‘rnatish bepul. Birinchi 14 kun ichida natija ko‘rmasangiz, hech qanday savolsiz to‘lovni qaytaramiz.',
				)}
			</p>
		</section>
	);
};

function ConnectorPath() {
	const ref = useRef<SVGSVGElement>(null);
	const inView = useInView(ref, { once: true, amount: 0.3 });
	const prefersReducedMotion = useReducedMotion();

	return (
		<svg
			ref={ref}
			aria-hidden
			viewBox="0 0 1000 60"
			preserveAspectRatio="none"
			className="-translate-y-1/2 absolute top-12 left-0 z-0 hidden h-16 w-full md:block"
		>
			<defs>
				<linearGradient id="connector-gradient" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor="hsl(var(--brand))" stopOpacity="0.1" />
					<stop offset="50%" stopColor="hsl(var(--brand))" stopOpacity="0.7" />
					<stop offset="100%" stopColor="hsl(var(--brand))" stopOpacity="0.1" />
				</linearGradient>
			</defs>

			<motion.path
				d="M 60 30 Q 250 0 500 30 T 940 30"
				fill="none"
				stroke="url(#connector-gradient)"
				strokeWidth="2"
				strokeLinecap="round"
				strokeDasharray="6 6"
				initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
				animate={inView ? { pathLength: 1 } : { pathLength: 0 }}
				transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
			/>

			{[
				{ cx: 333, delay: 0.4 },
				{ cx: 666, delay: 0.9 },
			].map((dot) => (
				<motion.circle
					key={dot.cx}
					cx={dot.cx}
					cy={30}
					r={4}
					fill="hsl(var(--brand))"
					initial={
						prefersReducedMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
					}
					animate={inView ? { scale: 1, opacity: 1 } : {}}
					transition={{
						duration: 0.4,
						delay: dot.delay,
						ease: [0.16, 1, 0.3, 1],
					}}
				/>
			))}
		</svg>
	);
}

export default HowItWorks;
