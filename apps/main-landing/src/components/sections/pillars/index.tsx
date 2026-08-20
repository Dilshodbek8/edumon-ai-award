'use client';
import { cn } from '@esm-front/shared-ui';
import { motion, type Variant, type Variants } from 'framer-motion';
import {
	ArrowRight,
	Bell,
	Bot,
	Check,
	Gamepad2,
	Layers3,
	type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { Fragment, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { InView } from '../../in-view';
import { SectionLabel } from '../../section-label';
import PillarVisual from './pillar-visual';

const containerVariants: { hidden: Variant; visible: Variant } = {
	hidden: {},
	visible: {
		transition: { staggerChildren: 0.09, delayChildren: 0.05 },
	},
};

const fadeUp: Variants = {
	hidden: { opacity: 0, y: 18 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
	},
};

const fadeUpSmall: Variants = {
	hidden: { opacity: 0, y: 10 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
	},
};

const sideInRight: Variants = {
	hidden: { opacity: 0, x: 28, scale: 0.97 },
	visible: {
		opacity: 1,
		x: 0,
		scale: 1,
		transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
	},
};

const sideInLeft: Variants = {
	hidden: { opacity: 0, x: -28, scale: 0.97 },
	visible: {
		opacity: 1,
		x: 0,
		scale: 1,
		transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
	},
};

interface Pillar {
	index: string;
	icon: LucideIcon;
	eyebrow: string;
	title: string;
	subhead: string;
	bullets: string[];
	visual: 'multi-branch' | 'ai-report' | 'parent-bot' | 'growth';
}

const Pillars = () => {
	const { t } = useTranslation();

	const pillars: Pillar[] = useMemo(
		() => [
			{
				index: '01',
				icon: Gamepad2,
				eyebrow: t("O'sish dvigateli: ushlab turish + jalb qilish"),
				title: t("O'yinlar talabani ushlaydi. Lead board yangisini olib keladi."),
				subhead: t(
					"Edumon ikkita o'sish dvigatelini birlashtiradi: Kahoot uslubidagi o'yinlar va tanga mukofotlari bilan talabalar qoladi, dinamik formalar va CRM bilan yangilari keladi.",
				),
				bullets: [
					t(
						"Kahoot uslubidagi quizlar va lug'at o'yinlari: bola darsni qoldirmaydi. Yutuqi uchun tanga oladi, sovg'aga almashtiradi.",
					),
					t(
						"Dinamik lead formalar: Instagram, Telegram bot, sayt — har bir kanal uchun forma, hammasi bitta CRM'ga tushadi.",
					),
					t(
						"Lead board (kanban): so'rovdan ro'yxatga olishgacha har bir bosqich — qaysi etapda to'xtaganini darhol ko'rasiz.",
					),
				],
				visual: 'growth',
			},
			{
				index: '02',
				icon: Bot,
				eyebrow: t('AI zerikarli ishlarni bajaradi'),
				title: t(
					"Uy vazifa tekshirish, test va lug'at yaratish, talaba hisobotlari — AI o'zi qiladi.",
				),
				subhead: t(
					"Soatlik ishlar — daqiqalarda. O'qituvchi vazifani tekshirmaydi, hisobotni yozmaydi, testni o'ylab topmaydi. AI bajaradi, o'qituvchi tasdiqlaydi.",
				),
				bullets: [
					t(
						'AI uy vazifalarini tekshiradi va talaba hisobotlarini har hafta avtomatik yozadi.',
					),
					t(
						'AI test generatori: IELTS, Speaking, Grammar — bir necha daqiqada tayyor test.',
					),
					t(
						"AI lug'at o'yinlari: Kahoot tipidagi mashqlarni darhol generatsiya qiladi.",
					),
				],
				visual: 'ai-report',
			},
			{
				index: '03',
				icon: Bell,
				eyebrow: t('Ota-ona va talabalar avtomatik xabardor'),
				title: t(
					"Bola darsga kelmadi? To'lov vaqti yetdi? Edumon o'zi xabar beradi.",
				),
				subhead: t(
					"To'qqiz hodisa uchun — SMS va Telegram avtomatik. Ota-onalar so'ramaydi, ular biladi.",
				),
				bullets: [
					t('SMS + Telegram avtomatik bildirishnomalar 9 ta hodisa uchun.'),
					t('Talaba dashboardi: jadval, vazifa, balans, tangalar, o‘yinlar.'),
					t("To'liq ota-ona ilovasi — bugun ishlaydi."),
				],
				visual: 'parent-bot',
			},
			{
				index: '04',
				icon: Layers3,
				eyebrow: t('Hammasi bitta joyda'),
				title: t(
					"Telegram guruhlari, Excel jadvallari, qog'oz daftarlar — Edumon hammasini almashtiradi.",
				),
				subhead: t(
					'Filiallar, kassalar, davomat va xodimlar — bir ekranda boshqariladi.',
				),
				bullets: [
					t(
						'Multi-filial dashboard: filial daromadi, qarzdorlar va faol talabalar — bir ekranda.',
					),
					t(
						"To'lovlar va kassalar: Payme va naqd to'lovlar bitta tarixda — qaysi filialda nima bo'lganini ko'rasiz.",
					),
					t(
						'Filiallararo solishtiruv: qaysi filial daromadi yuqori, qaysi pasayyapti — real vaqtda.',
					),
				],
				visual: 'multi-branch',
			},
		],
		[t],
	);

	return (
		<section
			id="features"
			className="relative scroll-mt-24"
			aria-label={t('Imkoniyatlar')}
		>
			<InView
				as="div"
				once
				variants={containerVariants}
				viewOptions={{ once: true, amount: 0.2 }}
				className="mx-auto mb-16 max-w-3xl px-4 text-center md:mb-24"
			>
				<motion.span variants={fadeUpSmall} className="block">
					<SectionLabel>{t('Imkoniyatlar')}</SectionLabel>
				</motion.span>
				<motion.h2
					variants={fadeUp}
					className="mt-4 font-semibold text-3xl tracking-[-0.015em] md:text-5xl md:leading-[1.05]"
				>
					{t(
						'Excel, Telegram, daftar — uchalasi tarixga aylanadi. Bitta tizim qoladi.',
					)}
				</motion.h2>
				<motion.p
					variants={fadeUp}
					className="mt-5 font-medium text-base text-muted-foreground md:text-lg"
				>
					{t(
						"Markaz egalari Excel jadvallaridan, Telegram guruhlaridan, qog'oz daftarlardan charchashdi. Edumon — har bir og'riqning aniq yechimi.",
					)}
				</motion.p>
			</InView>

			<div className="flex flex-col gap-24 md:gap-32 lg:gap-40">
				{pillars.map((pillar, i) => (
					<Fragment key={pillar.index}>
						<PillarRow pillar={pillar} reverse={i % 2 === 1} />
						{i === 1 && <PratfallCallout />}
					</Fragment>
				))}
			</div>
		</section>
	);
};

function PratfallCallout() {
	const { t } = useTranslation();
	return (
		<InView
			as="div"
			once
			variants={{
				hidden: { opacity: 0, y: 16 },
				visible: { opacity: 1, y: 0 },
			}}
			transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
			viewOptions={{ once: true, amount: 0.2 }}
			className="mx-auto max-w-3xl rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-8 text-center sm:px-10"
		>
			<SectionLabel tone="muted">{t('Tunda ham ishlaydi')}</SectionLabel>
			<p className="mt-3 font-medium text-foreground/90 text-lg leading-relaxed sm:text-xl">
				{t(
					"Siz uxlayotganda Edumon to'lov qabul qiladi, qarzni eslatadi, ota-onalarga xabar yuboradi. Ertalab — siz dam olgansiz.",
				)}
			</p>
		</InView>
	);
}

function PillarRow({ pillar, reverse }: { pillar: Pillar; reverse: boolean }) {
	const { t } = useTranslation();
	const Icon = pillar.icon;
	const sideIn = reverse ? sideInLeft : sideInRight;

	return (
		<InView
			as="div"
			once
			variants={containerVariants}
			viewOptions={{ once: true, amount: 0.2 }}
			className={cn('relative grid items-center gap-10 lg:grid-cols-12 lg:gap-16')}
		>
			<motion.div
				variants={containerVariants}
				className={cn('lg:col-span-5', reverse && 'lg:col-start-8 lg:row-start-1')}
			>
				<motion.div variants={fadeUpSmall} className="flex items-baseline gap-4">
					<motion.span
						initial={{ opacity: 0, y: 18, letterSpacing: '0.04em' }}
						whileInView={{ opacity: 1, y: 0, letterSpacing: '-0.04em' }}
						viewport={{ once: true, amount: 0.3 }}
						transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
						className="font-mono font-semibold text-5xl text-brand/30 tabular-nums tracking-tighter md:text-7xl"
					>
						{pillar.index}
					</motion.span>
					<span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1 font-mono text-[11px] text-muted-foreground uppercase tracking-[0.18em]">
						<Icon className="h-3.5 w-3.5" />
						{pillar.eyebrow}
					</span>
				</motion.div>

				<motion.h3
					variants={fadeUp}
					className="mt-5 font-semibold text-2xl tracking-[-0.015em] md:text-4xl md:leading-[1.1]"
				>
					{pillar.title}
				</motion.h3>

				<motion.p
					variants={fadeUp}
					className="mt-4 font-medium text-base text-muted-foreground leading-relaxed md:text-lg"
				>
					{pillar.subhead}
				</motion.p>

				<motion.ul
					variants={containerVariants}
					className="mt-7 flex flex-col gap-3.5"
				>
					{pillar.bullets.map((b) => (
						<motion.li
							key={b}
							variants={fadeUpSmall}
							className="flex items-start gap-3 text-foreground/90 text-sm leading-relaxed md:text-base"
						>
							<span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
								<Check className="h-3 w-3" strokeWidth={3} />
							</span>
							<span>{b}</span>
						</motion.li>
					))}
				</motion.ul>

				<motion.div variants={fadeUpSmall} className="mt-7">
					<Link
						href="/book-demo"
						className="group inline-flex items-center gap-1.5 font-medium text-foreground text-sm underline-offset-[6px] hover:underline"
					>
						{t("Demoda ko'rish")}
						<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
					</Link>
				</motion.div>
			</motion.div>

			<motion.div
				variants={sideIn}
				whileHover={{ y: -4, scale: 1.01 }}
				transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
				className={cn('lg:col-span-7', reverse && 'lg:col-start-1 lg:row-start-1')}
			>
				<PillarVisual variant={pillar.visual} />
			</motion.div>
		</InView>
	);
}

export default Pillars;
