'use client';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@esm-front/shared-ui';
import { HelpCircle, Send } from 'lucide-react';
import Link from 'next/link';
import { SectionLabel } from '../section-label';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

const FAQs = () => {
	const { t } = useTranslation();

	const faqs = useMemo(
		() => [
			{
				name: 'item-1',
				question: t('Mavjud talabalar ro‘yxatimni o‘tkazish qiyinmi?'),
				answer: t(
					'Yo‘q. Excel yoki Google Sheets faylingizni biz o‘zimiz import qilamiz — odatda 30 daqiqada. Bir nechta tizimdan birlashtirish kerak bo‘lsa, shaxsiy menejer biriktirib qo‘yamiz.',
				),
			},
			{
				name: 'item-3',
				question: t('O‘qituvchilarim murakkab tizimni o‘rganishni xohlamaydi.'),
				answer: t(
					'Edumon Telegram bot orqali ham ishlaydi. O‘qituvchilar yangi narsa o‘rganmaydi — ular allaqachon Telegram‘da. Davomat, vazifa, baho — hammasi shu yerda.',
				),
			},
			{
				name: 'item-4',
				question: t('Ma‘lumotlarim qayerda saqlanadi?'),
				answer: t(
					'O‘zbekiston serverlarida. SOC 2 standartlari bo‘yicha shifrlangan. Sizning ma‘lumotlaringiz hech qachon boshqa mijozning hisobidan ko‘rinmaydi va biz uni hech kimga sotmaymiz.',
				),
			},
			{
				name: 'item-5',
				question: t(
					'Agar Edumon‘ni tark etishni xohlasam, ma‘lumotlarim qayerda qoladi?',
				),
				answer: t(
					'Hammasini eksport qilasiz — CSV, JSON, Excel formatida. Sizning ma‘lumotingiz sizniki. Migratsiya hujjatlari shartnomada yozilgan.',
				),
			},
			{
				name: 'item-6',
				question: t('Hozir biz Excel‘da yaxshi ishlayapmiz. Edumon kerakmi?'),
				answer: t(
					'Excel‘da 50 talabagacha — yashaydi. 100 talabadan keyin har oyda 1–2 to‘lov yo‘qoladi, har 3 oyda bitta hodisada admin ketadi va tarix bilan ketadi. Edumon hozir kerak emas — lekin keyin kerak bo‘lganda eski Excel‘ingiz yo‘q bo‘ladi.',
				),
			},
			{
				name: 'item-7',
				question: t('Narxi to‘g‘ri keladimi?'),
				answer: t(
					'Bitta o‘qituvchi haftasiga 4 soat ortiq ish qiladi. 5 o‘qituvchili markazda — oyiga 80 soat. Edumon‘ning eng past plani — 80 soatlik ish haqi‘dan kam.',
				),
			},
			{
				name: 'item-8',
				question: t('Demo nima beradi? Sotuvchi gap bo‘ladimi?'),
				answer: t(
					'30 daqiqa. Menejerimiz markazingizga kelib, muammolaringizni o‘rganadi va Edumon‘ni ko‘rsatadi. Sotuvchi gapi yo‘q — agar mos kelmasa, biz birinchi aytamiz.',
				),
			},
		],
		[t],
	);

	return (
		<section
			id="faqs"
			className="scroll-mt-24 grid items-start gap-10 md:grid-cols-12 md:gap-12"
		>
			<div className="md:col-span-5 lg:col-span-4 md:sticky md:top-32">
				<SectionLabel>{t('FAQ')}</SectionLabel>
				<h2 className="mt-4 font-semibold text-3xl tracking-[-0.015em] md:text-4xl md:leading-[1.05] lg:text-5xl">
					{t('Savollaringiz bormi?')}
				</h2>
				<p className="mt-5 font-medium text-base text-muted-foreground leading-relaxed md:text-lg">
					{t(
						'Demo‘ga yozilishdan oldin odamlar so‘raydigan savollar. Boshqasi bo‘lsa — yozing yoki demo‘ga yozilib, biz bilan suhbatda bering.',
					)}
				</p>
				<Link
					href="https://t.me/edumon_uz"
					target="_blank"
					rel="noopener noreferrer"
					className="group mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-foreground text-sm transition-all hover:border-foreground/30"
				>
					<Send className="h-4 w-4" />
					@edumon_uz
				</Link>
			</div>

			<div className="md:col-span-7 lg:col-span-8">
				<Accordion
					type="single"
					collapsible
					defaultValue="item-1"
					className="flex flex-col gap-3"
				>
					{faqs.map(({ name, question, answer }, i) => (
						<AccordionItem
							key={name}
							value={name}
							className="rounded-2xl border border-border/60 bg-background transition-colors hover:border-foreground/20 data-[state=open]:border-foreground/30 data-[state=open]:bg-muted/30"
						>
							<AccordionTrigger className="group items-center gap-4 px-6 py-5 text-start font-medium text-base hover:no-underline md:text-lg">
								<div className="flex flex-1 items-start gap-4">
									<span className="font-mono text-[11px] text-muted-foreground tabular-nums">
										{String(i + 1).padStart(2, '0')}
									</span>
									<span className="text-foreground">{question}</span>
								</div>
							</AccordionTrigger>
							<AccordionContent className="px-6 pb-5 pl-[3.25rem] text-muted-foreground text-sm leading-relaxed md:text-base">
								{answer}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>

				<div className="mt-6 flex items-center gap-3 rounded-2xl border border-dashed border-border bg-muted/20 p-5 text-sm">
					<HelpCircle className="h-5 w-5 shrink-0 text-brand" />
					<div>
						<div className="font-medium text-foreground">
							{t('Boshqa savol bormi?')}
						</div>
						<div className="text-muted-foreground">
							{t('Demo‘da 30 daqiqada hammasiga javob beramiz — sotuvchi gapi yo‘q.')}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};

export default FAQs;
