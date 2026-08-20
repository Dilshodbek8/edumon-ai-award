'use client';

import { Logo } from '@esm-front/shared-ui';
import {
	Blocks,
	CreditCard,
	Handshake,
	Milestone,
	Scale,
	// Users, // used by the hidden "Jamoa" footer link
	Webhook,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FooterLinks } from '../footer/footer-links';

export default function Footer() {
	const { t } = useTranslation();
	return (
		<div className="mt-10 w-full border-t pt-6 pb-14">
			<FooterLinks
				brand={{
					content: <Logo logoIcon="/images/logo-icon.png" />,
					description: t("O'quv markazlari uchun AI boshqaruv tizimi"),
				}}
				socialLinks={[
					{
						name: 'Telegram',
						href: 'https://t.me/edumon_uz',
					},
					{
						name: 'Instagram',
						href: 'https://instagram.com/edumon.uz',
					},
				]}
				columns={[
					{
						title: t("Asosiy bo'limlar"),
						links: [
							{
								name: t('Xususiyatlar'),
								Icon: Blocks,
								href: '/#features',
							},
							{
								name: t('Narxlar'),
								Icon: CreditCard,
								href: '/#pricing',
							},
							{
								name: t('KSS'),
								Icon: Webhook,
								href: '/#faqs',
							},
							// Hidden while the Team section is commented out.
							// {
							// 	name: t('nav.team'),
							// 	Icon: Users,
							// 	href: '/about',
							// },
							{
								name: t('Blog'),
								Icon: Milestone,
								href: '/blog',
							},
						],
					},
					{
						title: t("Yuridik bo'limlar"),
						links: [
							{
								name: t('Maxfiylik siyosati'),
								Icon: Scale,
								href: '/legal/privacy',
							},
							{
								name: t('Xizmatlardan foydalanish'),
								Icon: Handshake,
								href: '/legal/terms',
							},
						],
					},
				]}
			/>
		</div>
	);
}
