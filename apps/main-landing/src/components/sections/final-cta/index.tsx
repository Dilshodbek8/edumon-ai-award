'use client';
import { ArrowUpRight, CalendarCheck } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { SectionLabel } from '../../section-label';

const FinalCta = () => {
	const { t } = useTranslation();

	return (
		<section
			id="final-cta"
			aria-label={t('Demo band qilish')}
			className="relative scroll-mt-24"
		>
			<div
				className="relative overflow-hidden rounded-3xl border border-white/10 px-6 py-16 md:px-14 md:py-24"
				style={{
					backgroundColor: 'hsl(264 72% 42%)',
					backgroundImage:
						'linear-gradient(135deg, hsl(263 76% 50%) 0%, hsl(265 70% 34%) 100%)',
					boxShadow: '0 40px 120px -30px hsl(263 76% 45% / 0.6)',
				}}
			>
				<div
					aria-hidden
					className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_hsl(0_0%_100%/0.14)_1px,_transparent_0)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,_black_30%,_transparent_75%)]"
				/>
				<div
					aria-hidden
					className="-translate-x-1/2 -top-1/3 absolute left-1/2 h-[420px] w-[820px] rounded-full bg-white/15 blur-3xl"
				/>

				<div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
					<SectionLabel tone="invert">{t('Demoga taklif')}</SectionLabel>

					<h2 className="mt-5 text-balance font-bold text-4xl text-white tracking-[-0.02em] md:text-6xl md:leading-[1.02]">
						{t('Exceldan voz kechishga tayyormisiz?')}
					</h2>

					<p className="mt-6 max-w-2xl font-medium text-base text-white/85 leading-relaxed md:text-xl">
						{t('30 daqiqa. Markazingizda. Sizning ma‘lumotlaringiz bilan. Bepul.')}
					</p>

					<div className="mt-9 flex flex-wrap items-center justify-center gap-3">
						<Link
							href="/book-demo"
							className="group inline-flex h-11 items-center justify-center rounded-full bg-white px-8 font-semibold text-base text-brand shadow-xl shadow-black/25 transition-all hover:bg-white/90 hover:shadow-black/40"
						>
							{t('Demo band qilish')}
							<ArrowUpRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
						</Link>
						<Link
							href="https://t.me/edumon_uz"
							className="group inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 font-semibold text-sm text-white backdrop-blur-sm transition-all hover:border-white/50 hover:bg-white/20"
						>
							{t('Telegram‘da yozing')}
							<ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
						</Link>
					</div>

					<div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-white/85 text-xs sm:text-sm">
						<span className="inline-flex items-center gap-1.5">
							<CalendarCheck className="h-3.5 w-3.5 text-white" />
							{t('Markazingizda 30 daqiqalik uchrashuv')}
						</span>
						<span className="hidden h-1 w-1 rounded-full bg-white/40 sm:inline-block" />
						<span>
							{t('O‘rnatish bepul · birinchi haftada to‘liq qo‘llab-quvvatlash')}
						</span>
						<span className="hidden h-1 w-1 rounded-full bg-white/40 sm:inline-block" />
						<span>{t('14 kun ichida natija bo‘lmasa — pul qaytariladi')}</span>
					</div>
				</div>
			</div>
		</section>
	);
};

export default FinalCta;
