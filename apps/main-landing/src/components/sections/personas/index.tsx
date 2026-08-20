'use client';
import { cn } from '@esm-front/shared-ui';
import {
	ArrowUpRight,
	BadgeDollarSign,
	type LucideIcon,
	NotebookTabs,
	Smartphone,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionLabel } from '../../section-label';

interface PersonaCard {
	tag: string;
	icon: LucideIcon;
	headline: string;
	sub: string;
	bullets: string[];
	ctaLabel: string;
	ctaHref: string;
	tint: string;
	tone: 'owner' | 'teacher' | 'parent';
}

const Personas = () => {
	const { t } = useTranslation();

	const cards: PersonaCard[] = useMemo(
		() => [
			{
				tag: t('Markaz egalari uchun'),
				icon: BadgeDollarSign,
				headline: t("Filial daromadini real vaqt rejimida ko'ring"),
				sub: t(
					'Multi-filial dashboard, ish haqi avtomatik, hisobotlar bir tugmada.',
				),
				bullets: [
					t('Daromad, qarz, davomat — bitta ekranda'),
					t('Avtomatik ish haqi · 4 ta hisoblash sxemasi'),
				],
				ctaLabel: t('Demoga yoziling'),
				ctaHref: '/book-demo',
				tint: 'bg-gradient-to-br from-brand/10 via-transparent to-brand/5',
				tone: 'owner',
			},
			{
				tag: t("O'qituvchilar uchun"),
				icon: NotebookTabs,
				headline: t('Davomat, baholash va vazifa — bitta ekran'),
				sub: t("AI-yordamida vazifa tekshirish, Kahoot stilidagi o'yinlar."),
				bullets: [
					t("Davomat 15 soniyada · faceID va qo'lda davomat"),
					t('AI vazifa hisoboti · siz tasdiqlaysiz'),
				],
				ctaLabel: t("Imkoniyatlarni ko'rish"),
				ctaHref: '#features',
				tint:
					'bg-gradient-to-br from-emerald-500/10 via-transparent to-emerald-500/5',
				tone: 'teacher',
			},
			{
				tag: t('Ota-onalar uchun'),
				icon: Smartphone,
				headline: t('Ota-onalar avtomatik xabardor — admin tinch'),
				sub: t('SMS, Telegram, balans, baho, davomat.'),
				bullets: [
					t('Telegram bot · bugun, hozir ishlaydi'),
					t("Ota-ona to'lovni o'zi qiladi · Payme"),
				],
				ctaLabel: t('Demoga yoziling'),
				ctaHref: '/book-demo',
				tint: 'bg-gradient-to-br from-amber-500/10 via-transparent to-amber-500/5',
				tone: 'parent',
			},
		],
		[t],
	);

	return (
		<section id="personas" className="scroll-mt-24" aria-label={t('Kim uchun')}>
			<div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
				<SectionLabel>{t('Kim uchun')}</SectionLabel>
				<h2 className="mt-4 font-semibold text-3xl tracking-[-0.015em] md:text-5xl md:leading-[1.05]">
					{t('Uch toifa foydalanuvchi Edumon ekranini kuni davomida ochadi.')}
				</h2>
				<p className="mt-4 font-medium text-base text-muted-foreground md:text-lg">
					{t("Har biri o'ziga kerakli narsani ko'radi — boshqasini ko'rmaydi.")}
				</p>
			</div>

			<div className="grid gap-5 md:grid-cols-3">
				{cards.map((card) => {
					const Icon = card.icon;
					return (
						<div
							key={card.tag}
							className={cn(
								'group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border/60 p-6 transition-all duration-300 hover:border-foreground/20 md:p-7',
								card.tint,
							)}
						>
							<div
								aria-hidden
								className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_hsl(var(--foreground)/0.05)_1px,_transparent_0)] [background-size:18px_18px] opacity-0 transition-opacity group-hover:opacity-100"
							/>

							<div className="flex items-center justify-between">
								<span className="inline-flex items-center gap-1.5 rounded-full border border-brand bg-brand px-3 py-1 font-bold text-[11px] text-brand-foreground uppercase tracking-[0.12em]">
									<Icon className="h-3.5 w-3.5" />
									{card.tag}
								</span>
							</div>

							<h3 className="font-semibold text-xl leading-tight tracking-[-0.01em] md:text-2xl">
								{card.headline}
							</h3>

							<p className="text-muted-foreground text-sm md:text-base">{card.sub}</p>

							<ul className="mt-1 flex flex-col gap-2">
								{card.bullets.map((b) => (
									<li
										key={b}
										className="flex items-center gap-2 text-foreground/85 text-sm"
									>
										<span className="h-1 w-1 shrink-0 rounded-full bg-foreground/40" />
										<span>{b}</span>
									</li>
								))}
							</ul>

							<div className="mt-auto pt-4">
								<Link
									href={card.ctaHref}
									className={cn(
										'group/cta inline-flex items-center gap-1.5 font-semibold text-sm text-foreground hover:text-brand',
									)}
								>
									{card.ctaLabel}
									<ArrowUpRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
								</Link>
							</div>
						</div>
					);
				})}
			</div>
		</section>
	);
};

export default Personas;
