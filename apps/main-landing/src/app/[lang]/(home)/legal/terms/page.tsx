import type { TLanguage } from '@esm-front/shared/hooks';
import type { Metadata } from 'next';
import {
	OG_LOCALE_BY_LOCALE,
	SITE_NAME,
	buildAlternates,
	localeUrl,
	normalizeLocale,
} from '../../../../../config/seo';
import { getTranslations } from '../../../../../utils/i18n';

interface TermsOfServiceProps {
	params: { lang: string };
}

const TERMS_METADATA = {
	en: {
		title: 'Terms of Service | Edumon',
		description:
			"Review Edumon's Terms of Service. Learn about user responsibilities, content guidelines, and platform rules for our educational services.",
		keywords: [
			'terms of service',
			'Edumon terms',
			'user agreement',
			'education platform rules',
		],
	},
	ru: {
		title: 'Условия использования | Edumon',
		description:
			'Ознакомьтесь с условиями использования Edumon. Узнайте о правилах платформы, обязанностях пользователей и руководствах по контенту для наших образовательных услуг.',
		keywords: [
			'условия использования',
			'правила Edumon',
			'пользовательское соглашение',
			'правила образовательной платформы',
		],
	},
	uz: {
		title: 'Foydalanish Shartlari | Edumon',
		description:
			'Edumon platformasining foydalanish shartlari bilan tanishib chiqing. Oʻquv xizmatlarimiz uchun foydalanuvchi majburiyatlari, kontent qoidalari va platforma qoidalari haqida bilib oling.',
		keywords: [
			'foydalanish shartlari',
			'Edumon qoidalari',
			'foydalanuvchi kelishuvi',
			"ta'lim platformasi qoidalari",
		],
	},
} as const;

const DEFAULT_METADATA = TERMS_METADATA.uz;

export async function generateMetadata({
	params: { lang },
}: {
	params: { lang: TLanguage };
}): Promise<Metadata> {
	const locale = normalizeLocale(lang);
	const data = TERMS_METADATA[locale] ?? DEFAULT_METADATA;
	const path = '/legal/terms';
	const url = localeUrl(locale, path);

	return {
		title: data.title,
		description: data.description,
		keywords: [...data.keywords],
		alternates: {
			canonical: url,
			languages: buildAlternates(path),
		},
		openGraph: {
			title: data.title,
			description: data.description,
			url,
			siteName: SITE_NAME,
			type: 'article',
			locale: OG_LOCALE_BY_LOCALE[locale],
		},
		twitter: {
			card: 'summary',
			title: data.title,
			description: data.description,
		},
	};
}

const TermsOfService = async ({ params }: TermsOfServiceProps) => {
	const { t } = await getTranslations(params.lang || 'uz', 'translation');
	const terms = [
		{
			title: t('Xizmatlardan foydalanish'),
			content: t(
				"Siz xizmatlarimizdan faqat qonuniy maqsadlarda foydalanishga rozilik bildirasiz. Har qanday noqonuniy, zararli, yolg'on yoki ruhsat etilmagan faoliyat qat'iyan taqiqlanadi. Bizning xizmatimizdan foydalanganingizda amaldagi qonunlarga rioya qilishingiz shart.",
			),
		},
		{
			title: t('Foydalanuvchi hisoblari'),
			content: t(
				"Hisob yaratganingizda, siz kirish ma'lumotlaringiz xavfsizligini saqlash uchun javobgar bo'lasiz. Har qanday ruxsatsiz kirish holatida darhol biz bilan bog'lanishingiz kerak. Hisobdan foydalanish faqat tegishli foydalanuvchiga tegishli bo'lishi kerak.",
			),
		},
		{
			title: t('Intellektual mulk huquqlari'),
			content: t(
				"Veb-saytimizdagi barcha kontent, dizayn, logotiplar, dasturiy ta'minot va boshqa intellektual mulklar Edumon yoki litsenziya asosida ishlatilgan tomonlarga tegishlidir. Har qanday ruxsatsiz ko‘paytirish, tarqatish yoki foydalanish taqiqlanadi.",
			),
		},
		{
			title: t('Google xizmatlari bilan integratsiya'),
			content: t(
				"Biz Google Meet va boshqa Google API xizmatlaridan foydalanamiz. Foydalanuvchi ma'lumotlariga faqat darslarni yaratish va boshqarish maqsadida kiriladi. Ma'lumotlar maxfiyligi va xavfsizligi Google API xizmatlari foydalanuvchi ma'lumotlari siyosatiga muvofiq ta'minlanadi.",
			),
		},
		{
			title: t("Bekor qilish va to'xtatish"),
			content: t(
				"Agar siz ushbu shartlarni buzsangiz, biz xizmatlarga kirishingizni vaqtinchalik yoki butunlay to'xtatish huquqini saqlab qolamiz. Jiddiy buzilish holatlarida qonuniy choralar ko'rilishi mumkin.",
			),
		},
		{
			title: t("Mas'uliyatni cheklash"),
			content: t(
				'Xizmatlar "mavjud holatda" taqdim etiladi. Biz xizmatlardan foydalanish natijasida yuzaga kelgan har qanday to‘g‘ridan-to‘g‘ri, bilvosita yoki tasodifiy zararlar uchun javobgar emasmiz. Siz xizmatlardan o‘z xavf-xataringiz asosida foydalanasiz.',
			),
		},
		{
			title: t('Shartlarni o‘zgartirish'),
			content: t(
				"Biz ushbu Foydalanish Shartlarini istalgan vaqtda yangilash huquqini saqlab qolamiz. O'zgarishlar e'lon qilingandan so'ng xizmatlardan foydalanishda davom etishingiz yangilangan shartlarga rozilik bildirganingizni anglatadi. Iltimos, bu sahifani vaqti-vaqti bilan ko‘rib chiqing.",
			),
		},
		{
			title: t('Qo‘llaniladigan qonunchilik'),
			content: t(
				'Ushbu shartlar O‘zbekiston Respublikasining amaldagi qonunchiligiga muvofiq tartibga solinadi va talqin etiladi. Har qanday nizolar Toshkent shahri, Shayxontohur tumanidagi tegishli sudlarda ko‘rib chiqiladi.',
			),
		},
		{
			title: t('Bog‘lanish'),
			content: t(
				'Agar sizda ushbu Foydalanish Shartlariga oid savollar bo‘lsa, iltimos, biz bilan quyidagi manzil orqali bog‘laning: support@edumon.com.',
			),
		},
	];

	return (
		<div className="mx-auto text-justify my-16 min-h-screen max-w-4xl space-y-5 p-6">
			<h1 className="mb-4 font-semibold text-3xl">{t('Foydalanish Shartlari')}</h1>
			<p className="mb-2 text-sm text-gray-500">
				{t('Amal qilish sanasi')}: 4-{t('mart')}, 2025
			</p>
			<p className="mb-4">
				{t(
					'Ushbu Foydalanish Shartlari bizning veb-saytimiz va xizmatlarimizdan foydalanishni tartibga soladi. Xizmatlarimizdan foydalanish orqali siz ushbu shartlarga rioya qilishga va ularga rozilik bildirishga majbur ekanligingizni tasdiqlaysiz.',
				)}
			</p>

			{terms.map((term, index) => (
				<div key={index}>
					<h2 className="mt-6 font-medium text-xl">{`${index + 1}. ${term.title}`}</h2>
					<p className="mb-4">{term.content}</p>
				</div>
			))}
		</div>
	);
};

export default TermsOfService;
