import type { Locale } from '../config/seo';

export type FaqItem = {
	id: string;
	question: string;
	answer: string;
};

const FAQS_UZ: FaqItem[] = [
	{
		id: 'item-1',
		question: 'Mavjud talabalar ro‘yxatimni o‘tkazish qiyinmi?',
		answer:
			'Yo‘q. Excel yoki Google Sheets faylingizni biz o‘zimiz import qilamiz — odatda 30 daqiqada. Bir nechta tizimdan birlashtirish kerak bo‘lsa, shaxsiy menejer biriktirib qo‘yamiz.',
	},
	{
		id: 'item-3',
		question: 'O‘qituvchilarim murakkab tizimni o‘rganishni xohlamaydi.',
		answer:
			'Edumon Telegram bot orqali ham ishlaydi. O‘qituvchilar yangi narsa o‘rganmaydi — ular allaqachon Telegram‘da. Davomat, vazifa, baho — hammasi shu yerda.',
	},
	{
		id: 'item-4',
		question: 'Ma‘lumotlarim qayerda saqlanadi?',
		answer:
			'O‘zbekiston serverlarida. SOC 2 standartlari bo‘yicha shifrlangan. Sizning ma‘lumotlaringiz hech qachon boshqa mijozning hisobidan ko‘rinmaydi va biz uni hech kimga sotmaymiz.',
	},
	{
		id: 'item-5',
		question:
			'Agar Edumon‘ni tark etishni xohlasam, ma‘lumotlarim qayerda qoladi?',
		answer:
			'Hammasini eksport qilasiz — CSV, JSON, Excel formatida. Sizning ma‘lumotingiz sizniki. Migratsiya hujjatlari shartnomada yozilgan.',
	},
	{
		id: 'item-6',
		question: 'Hozir biz Excel‘da yaxshi ishlayapmiz. Edumon kerakmi?',
		answer:
			'Excel‘da 50 talabagacha — yashaydi. 100 talabadan keyin har oyda 1–2 to‘lov yo‘qoladi, har 3 oyda bitta hodisada admin ketadi va tarix bilan ketadi. Edumon hozir kerak emas — lekin keyin kerak bo‘lganda eski Excel‘ingiz yo‘q bo‘ladi.',
	},
	{
		id: 'item-7',
		question: 'Narxi to‘g‘ri keladimi?',
		answer:
			'Bitta o‘qituvchi haftasiga 4 soat ortiq ish qiladi. 5 o‘qituvchili markazda — oyiga 80 soat. Edumon‘ning eng past plani — 80 soatlik ish haqi‘dan kam.',
	},
	{
		id: 'item-8',
		question: 'Demo nima beradi? Sotuvchi gap bo‘ladimi?',
		answer:
			'30 daqiqa. Menejerimiz markazingizga kelib, muammolaringizni o‘rganadi va Edumon‘ni ko‘rsatadi. Sotuvchi gapi yo‘q — agar mos kelmasa, biz birinchi aytamiz.',
	},
];

const FAQS_RU: FaqItem[] = [
	{
		id: 'item-1',
		question: 'Сложно ли перенести существующий список студентов?',
		answer:
			'Нет. Мы сами импортируем ваш Excel или Google Sheets — обычно за 30 минут. Если нужно объединить несколько систем, прикрепим персонального менеджера.',
	},
	{
		id: 'item-3',
		question: 'Мои преподаватели не хотят учить сложную систему.',
		answer:
			'Edumon работает и через Telegram-бот. Преподаватели не учат ничего нового — они уже в Telegram. Посещаемость, задания, оценки — всё там.',
	},
	{
		id: 'item-4',
		question: 'Где хранятся мои данные?',
		answer:
			'На серверах в Узбекистане. Шифрование по стандарту SOC 2. Ваши данные никогда не видны другим клиентам, и мы их никому не продаём.',
	},
	{
		id: 'item-5',
		question: 'Если я захочу уйти из Edumon, где останутся мои данные?',
		answer:
			'Вы экспортируете всё — в CSV, JSON или Excel. Ваши данные — ваши. Условия миграции прописаны в договоре.',
	},
	{
		id: 'item-6',
		question: 'У нас сейчас всё нормально работает в Excel. Edumon нужен?',
		answer:
			'В Excel до 50 студентов — выживёте. После 100 студентов каждый месяц теряется 1–2 платежа, раз в 3 месяца уходит админ — и забирает с собой историю. Edumon сейчас не нужен — но когда понадобится, старого Excel уже не будет.',
	},
	{
		id: 'item-7',
		question: 'Цена оправдана?',
		answer:
			'Один преподаватель экономит 4 часа в неделю. В центре с 5 преподавателями — 80 часов в месяц. Самый дешёвый план Edumon стоит меньше 80 часов зарплаты.',
	},
	{
		id: 'item-8',
		question: 'Что даёт демо? Будет ли давление со стороны продаж?',
		answer:
			'30 минут. Наш менеджер приезжает в ваш центр, изучает ваши проблемы и показывает продукт. Никакого давления — если не подойдёт, скажем первыми.',
	},
];

const FAQS_EN: FaqItem[] = [
	{
		id: 'item-1',
		question: 'Is it hard to import my existing student list?',
		answer:
			"No. We import your Excel or Google Sheets file ourselves — usually in 30 minutes. If you're merging from multiple systems, we'll assign a dedicated migration manager.",
	},
	{
		id: 'item-3',
		question: 'My teachers do not want to learn a complex system.',
		answer:
			"Edumon works through a Telegram bot too. Teachers don't learn anything new — they're already in Telegram. Attendance, homework, grades — all there.",
	},
	{
		id: 'item-4',
		question: 'Where is my data stored?',
		answer:
			'On servers inside Uzbekistan. Encrypted to SOC 2 standards. Your data is never visible to other tenants, and we never sell it.',
	},
	{
		id: 'item-5',
		question: 'If I leave Edumon, where does my data go?',
		answer:
			'You export everything — CSV, JSON, Excel. Your data is yours. Migration terms are written into the contract.',
	},
	{
		id: 'item-6',
		question: 'We are running fine on Excel right now. Do we need Edumon?',
		answer:
			'Excel survives up to ~50 students. After 100 students you lose 1–2 payments a month, and every 3 months an admin leaves and takes the history. You may not need Edumon today — but when you need it, the old Excel will already be gone.',
	},
	{
		id: 'item-7',
		question: 'Is the price worth it?',
		answer:
			"One teacher saves 4 hours a week. In a center with 5 teachers that's 80 hours a month. Edumon's cheapest plan costs less than 80 hours of salary.",
	},
	{
		id: 'item-8',
		question: 'What does the demo include? Will there be sales pressure?',
		answer:
			'30 minutes. Our manager visits your center, learns your specific problems, and walks through the product. No sales pressure — if Edumon isn‘t the right fit, we say so first.',
	},
];

export const FAQS_BY_LOCALE: Record<Locale, FaqItem[]> = {
	uz: FAQS_UZ,
	ru: FAQS_RU,
	en: FAQS_EN,
};

export function getFaqs(locale: Locale): FaqItem[] {
	return FAQS_BY_LOCALE[locale] ?? FAQS_UZ;
}
