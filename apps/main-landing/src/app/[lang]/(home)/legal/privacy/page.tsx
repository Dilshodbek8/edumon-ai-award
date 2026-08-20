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

interface PrivacyPolicyProps {
	params: { lang: string };
}

const METADATA = {
	en: {
		title: 'Privacy Policy',
		description:
			'How Edumon collects, uses, and protects your information across our education management platform — including Google Workspace API data usage.',
	},
	ru: {
		title: 'Политика конфиденциальности',
		description:
			'Как Edumon собирает, использует и защищает ваши данные на платформе управления образовательным центром — включая использование Google Workspace API.',
	},
	uz: {
		title: 'Maxfiylik siyosati',
		description:
			"Edumon platformasi sizning ma'lumotlaringizni qanday yig'ishi, ishlatishi va himoya qilishi — Google Workspace API ma'lumotlari bo'yicha qoidalar bilan birga.",
	},
} as const;

export async function generateMetadata({
	params: { lang },
}: {
	params: { lang: TLanguage };
}): Promise<Metadata> {
	const locale = normalizeLocale(lang);
	const data = METADATA[locale];
	const path = '/legal/privacy';
	const url = localeUrl(locale, path);

	return {
		title: data.title,
		description: data.description,
		alternates: {
			canonical: url,
			languages: buildAlternates(path),
		},
		openGraph: {
			title: `${data.title} | ${SITE_NAME}`,
			description: data.description,
			url,
			siteName: SITE_NAME,
			type: 'article',
			locale: OG_LOCALE_BY_LOCALE[locale],
		},
		twitter: {
			card: 'summary',
			title: `${data.title} | ${SITE_NAME}`,
			description: data.description,
		},
	};
}

const PrivacyPolicy = async ({ params }: PrivacyPolicyProps) => {
	const { t } = await getTranslations(params.lang, 'translation');

	return (
		<div className="mx-auto text-justify my-16 min-h-screen max-w-4xl space-y-5 p-6">
			<div className="prose prose-lg">
				<h1 className="mb-8 font-semibold text-3xl">{t('Maxfiylik siyosati')}</h1>

				<div className="mb-8">
					<p>
						{/* Last updated date */}
						<strong>{t('Oxirgi yangilanish')}:</strong> 18/06/2025
					</p>
				</div>

				{/* Introduction */}
				<p className="lead">{t("Edumon'ni tanlaganingiz uchun tashakkur.")}</p>

				{/* Section 1: Data Collection */}
				<h2 className="mt-8 mb-4 font-medium text-2xl">
					{t('1. Biz qanday maʼlumotlarni yigʻamiz')}
				</h2>

				<h3 className="mt-4 mb-2 font-medium text-xl">
					{t('1.1 Shaxsiy maʼlumotlar')}
				</h3>
				<ul>
					<li>
						{t(
							'Ism, elektron pochta manzili, telefon raqami va boshqa aloqa maʼlumotlari',
						)}
					</li>
					<li>
						{t(
							'Hisob maʼlumotlari (foydalanuvchi nomi, parol va autentifikatsiya maʼlumotlari)',
						)}
					</li>
					<li>
						{t('Toʻlov maʼlumotlari (agar obuna xizmatlari uchun qoʻllanilsa)')}
					</li>
				</ul>

				<h3 className="mt-4 mb-2 font-medium text-xl">
					{t('1.2 Taʼlim va foydalanish maʼlumotlari')}
				</h3>
				<ul>
					<li>
						{t(
							'Talaba yozuvlari, davomat, test natijalari va oʻqish jarayonini kuzatish',
						)}
					</li>
					<li>{t('Oʻqituvchi jadvali, sinf boshqaruvi va dars rejalari')}</li>
					<li>
						{t(
							'Foydalanish tahlili (tizimga kirish faolligi, funksiyalardan foydalanish va tizim unumdorligi)',
						)}
					</li>
				</ul>

				<h3 className="mt-4 mb-2 font-medium text-xl">
					{t('1.3 Avtomatik ravishda yigʻiladigan maʼlumotlar')}
				</h3>
				<ul>
					<li>
						{t('Qurilma maʼlumotlari (IP manzil, brauzer turi, operatsion tizim)')}
					</li>
					<li>
						{t(
							'Cookie fayllar va kuzatuv texnologiyalari orqali foydalanuvchi tajribasini yaxshilash',
						)}
					</li>
				</ul>

				{/* Section 2: How We Use Your Data */}
				<h2 className="mt-8 mb-4 font-medium text-2xl">
					{t('2. Maʼlumotlaringizdan qanday foydalanamiz')}
				</h2>
				<p>{t('Yigʻilgan maʼlumotlar quyidagi maqsadlarda ishlatiladi:')}</p>
				<ul>
					<li>
						{t('Edumon xizmatlarini taqdim etish, qoʻllab-quvvatlash va yaxshilash')}
					</li>
					<li>
						{t(
							'Foydalanuvchi tajribasini shaxsiylashtirish va tizim samaradorligini oshirish',
						)}
					</li>
					<li>{t('Toʻlovlarni qayta ishlash va obunalarni boshqarish')}</li>
					<li>
						{t(
							'Yangilanishlar, xavfsizlik ogohlantirishlari va texnik yordam xabarlarini yuborish',
						)}
					</li>
					<li>
						{t('Xavfsizlikni nazorat qilish, firibgarlikni aniqlash va oldini olish')}
					</li>
					<li>{t('Qonuniy majburiyatlarga rioya qilish')}</li>
				</ul>

				{/* Section 3: Data Sharing and Disclosure */}
				<h2 className="mt-8 mb-4 font-medium text-2xl">
					{t('3. Maʼlumot almashish va oshkor qilish')}
				</h2>
				<p>
					{t(
						'Biz sizning shaxsiy maʼlumotlaringizni sotmaymiz yoki ijaraga bermaymiz. Ammo quyidagi holatlarda maʼlumotlar almashilishi mumkin:',
					)}
				</p>
				<ul>
					<li>
						{t(
							'Edumon faoliyatida yordam beruvchi ishonchli uchinchi tomon xizmat koʻrsatuvchilar bilan',
						)}
					</li>
					<li>
						{t(
							'Talabalar va oʻqituvchilar hisoblarini boshqaruvchi taʼlim muassasalari va administratorlar bilan',
						)}
					</li>
					<li>
						{t(
							'Qonuniy va tartibga soluvchi talablar asosida davlat organlari bilan',
						)}
					</li>
					<li>
						{t('Biznes o‘tkazmalari (masalan, qo‘shilish yoki sotib olish) vaqtida')}
					</li>
				</ul>

				{/* Section 4: Google API Services Information */}
				<h2 className="mt-8 mb-4 font-medium text-2xl">
					{t('4. Google API xizmatlariga oid maʼlumot')}
				</h2>
				<p>
					{t(
						'Edumon oʻz xizmatlarida Google Meet va boshqa Google xizmatlari bilan integratsiyani taʼminlaydi. Google foydalanuvchi maʼlumotlariga kirish va ulardan foydalanish quyidagi siyosatlarga muvofiq amalga oshiriladi:',
					)}
				</p>
				<ul>
					<li>
						{t(
							'Google API orqali faqat o‘qituvchi va talabalar o‘rtasida onlayn darslar tashkil etish uchun foydalaniladi',
						)}
					</li>
					<li>
						{t(
							'Ushbu maʼlumotlar reklama yoki boshqa nomaqsadli foydalanish uchun ishlatilmaydi',
						)}
					</li>
					<li>
						{t(
							'Google foydalanuvchi maʼlumotlariga cheklangan, xavfsiz va foydalanuvchi ruxsati asosida kiriladi',
						)}
					</li>
					{/* Explicit affirmation regarding AI/ML models */}
					<li>
						{t(
							"Google Workspace API-lari orqali olingan foydalanuvchi ma'lumotlari umumiy AI va/yoki ML modellarini ishlab chiqish, yaxshilash yoki o'qitish uchun ishlatilmaydi.",
						)}
					</li>
				</ul>
				<p>
					{t(
						'Google API xizmatlari foydalanuvchi maʼlumotlari siyosati bilan quyidagi havola orqali tanishishingiz mumkin:',
					)}{' '}
					<br />
					<a
						href="https://developers.google.com/terms/api-services-user-data-policy"
						target="_blank"
						rel="noopener noreferrer"
					>
						https://developers.google.com/terms/api-services-user-data-policy
					</a>
				</p>

				{/* NEW Section 5: Data Protection Measures */}
				<h2 className="mt-8 mb-4 font-medium text-2xl">
					{t("5. Ma'lumotlarni Himoyalash Choralarimiz")}
				</h2>
				<p>
					{t(
						"Biz sizning shaxsiy va sezgir ma'lumotlaringizni himoya qilishga jiddiy yondashamiz. Ma'lumotlaringizni ruxsatsiz kirish, o'zgartirish, oshkor qilish yoki yo'qotishdan himoya qilish uchun quyidagi choralarni qo'llaymiz:",
					)}
				</p>
				<ul>
					<li>
						<strong>{t("Ma'lumotlarni Shifrlash:")}</strong>{' '}
						{t(
							"Biz ma'lumotlarni uzatishda ham, saqlashda ham shifrlash texnologiyalaridan foydalanamiz.",
						)}
					</li>
					<li>
						<strong>{t('Kirish Nazorati:')}</strong>{' '}
						{t(
							"Faqatgina vakolatli xodimlar zarurat tug'ilganda ma'lumotlarga kirish imkoniyatiga ega bo'ladilar va ularning kirishi qat'iy nazorat qilinadi.",
						)}
					</li>
					<li>
						<strong>{t('Muntazam Xavfsizlik Tekshiruvlari:')}</strong>{' '}
						{t(
							"Ma'lumotlarni himoyalash tizimlarimizning samaradorligini ta'minlash uchun muntazam ravishda xavfsizlik tekshiruvlari va zaifliklarni skanerlash ishlarini olib boramiz.",
						)}
					</li>
					<li>
						<strong>{t('Qonuniy Talablarga Rioya Qilish:')}</strong>{' '}
						{t(
							"Biz amaldagi ma'lumotlarni himoyalash qonunlari va qoidalariga to'liq rioya qilamiz.",
						)}
					</li>
				</ul>

				{/* Section 6: User Control and Choice (renumbered) */}
				<h2 className="mt-8 mb-4 font-medium text-2xl">
					{t('6. Foydalanuvchi nazorati va tanlovi')}
				</h2>
				<ul>
					<li>
						{t(
							'Foydalanuvchilar o‘z profilini va hisob sozlamalarini koʻrish va tahrirlash huquqiga ega',
						)}
					</li>
					<li>
						{t(
							'Hisobni oʻchirish yoki maʼlumotlarni olib tashlashni soʻrashlari mumkin',
						)}
					</li>
					<li>
						{t(
							'Ruxsatni qaytarib olish huquqiga ega (baʼzi xizmatlar ishlamay qolishi mumkin)',
						)}
					</li>
				</ul>

				{/* Section 7: Contact Information (renumbered) */}
				<h2 className="mt-8 mb-4 font-medium text-2xl">{t('7. Bogʻlanish')}</h2>
				<p>
					{t(
						'Agar ushbu Maxfiylik Siyosati boʻyicha savollaringiz boʻlsa, quyidagi manzil orqali biz bilan bogʻlaning:',
					)}
				</p>
				<div className="mt-4">
					<p>
						<strong>{t('Edumon Qo‘llab-quvvatlash Jamoasi')}</strong>
						<br />
						{t('Edumon MChJ')}
						<br />
						support@edumon.com
						<br />
						{t('Bel Tepa 24J/19')}
						<br />
						{t('Toshkent shahar, Shayhontohur tumani')}
						<br />
						{t('O‘zbekiston')}
					</p>
				</div>
			</div>
		</div>
	);
};

export default PrivacyPolicy;
