'use client';
import { useTranslation } from 'react-i18next';
import { TestimonialsSection } from './testimonials-with-marque';

export default function Testimonials() {
	const { t } = useTranslation();

	// NOTE: avatar deliberately empty until real owner photos are collected.
	// Stock photos in this market read as fake within seconds — initials-fallback
	// is the holding pattern. See LANDING_COPY_PSYCHOLOGY_AUDIT.md §4.
	const testimonials = [
		{
			author: {
				name: 'Otabek Qodirov',
				handle: t('IELTS Pro · Toshkent · 3 filial'),
				avatar: '',
			},
			text: t(
				'6 yil Excelda yashadim. Endi hech qachon qaytmayman. Har kuni ertalab 4 ta filial daromadini bitta ekranda ko‘raman.',
			),
		},
		{
			author: {
				name: 'Dilnoza Karimova',
				handle: t('English Lab · Toshkent · 2 filial'),
				avatar: '',
			},
			text: t(
				'Ota-onalar har kuni «bola keldimi?» deb yozardi. Endi Telegram bot o‘zi xabar beradi. Adminim oyiga 12 soat tejaydi.',
			),
		},
		{
			author: {
				name: 'Akmal Saidov',
				handle: t('IT Bilim · Toshkent · 5 filial'),
				avatar: '',
			},
			text: t(
				'Boshlanishida 2 hafta o‘rganishga ketdi. Hozir o‘sha hafta uchun rahmat aytaman. 5 filialni Excel‘da boshqarish kabus edi — 2 soatda migratsiya bo‘ldi, bitta talaba ham yo‘qolmadi.',
			),
		},
	];

	return (
		<TestimonialsSection
			title={t('Ular Edumon bilan ishlaydi.')}
			testimonials={testimonials}
		/>
	);
}
