import { ImageResponse } from 'next/og';
import { type Locale, normalizeLocale } from '../../../config/seo';

export const runtime = 'edge';
export const alt = 'Edumon — Education Center Management Platform';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const COPY: Record<
	Locale,
	{ eyebrow: string; headline: string; subline: string }
> = {
	uz: {
		eyebrow: 'EDUMON · TA‘LIM MARKAZLARI UCHUN',
		headline: "Excelda yashashni to'xtating.",
		subline: "To'lovlar, davomat, ish haqi, AI hisobotlar — bittada.",
	},
	ru: {
		eyebrow: 'EDUMON · ДЛЯ УЧЕБНЫХ ЦЕНТРОВ',
		headline: 'Хватит жить в Excel.',
		subline: 'Платежи, посещаемость, зарплата, AI-отчёты — в одном месте.',
	},
	en: {
		eyebrow: 'EDUMON · FOR EDUCATION CENTERS',
		headline: 'Stop running your center on Excel.',
		subline: 'Payments, attendance, payroll, AI reports — all in one.',
	},
};

export default async function OpenGraphImage({
	params,
}: {
	params: { lang: string };
}) {
	const lang = normalizeLocale(params.lang);
	const copy = COPY[lang];

	return new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				padding: '72px',
				background:
					'radial-gradient(circle at 15% 20%, rgba(124, 58, 237, 0.35), transparent 55%), radial-gradient(circle at 85% 90%, rgba(168, 85, 247, 0.28), transparent 50%), #0a0a0a',
				color: '#fafafa',
				fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
			}}
		>
			<div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
				<div
					style={{
						width: 56,
						height: 56,
						borderRadius: 14,
						background:
							'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 32,
						fontWeight: 700,
					}}
				>
					E
				</div>
				<div
					style={{
						fontSize: 30,
						fontWeight: 600,
						letterSpacing: '-0.01em',
					}}
				>
					Edumon
				</div>
			</div>

			<div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
				<div
					style={{
						fontSize: 18,
						letterSpacing: '0.18em',
						color: '#a78bfa',
						fontWeight: 600,
					}}
				>
					{copy.eyebrow}
				</div>
				<div
					style={{
						fontSize: 84,
						lineHeight: 1.04,
						fontWeight: 700,
						letterSpacing: '-0.02em',
						maxWidth: 1000,
					}}
				>
					{copy.headline}
				</div>
				<div
					style={{
						fontSize: 32,
						lineHeight: 1.35,
						color: '#d4d4d8',
						maxWidth: 980,
					}}
				>
					{copy.subline}
				</div>
			</div>

			<div
				style={{
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					fontSize: 22,
					color: '#a1a1aa',
				}}
			>
				<div style={{ display: 'flex', gap: 14 }}>
					<span>edumon.uz</span>
					<span>·</span>
					<span>80+ markaz</span>
					<span>·</span>
					<span>UZ · RU · EN</span>
				</div>
				<div
					style={{
						padding: '12px 22px',
						borderRadius: 999,
						background: '#7c3aed',
						color: '#fff',
						fontWeight: 600,
					}}
				>
					Book a demo →
				</div>
			</div>
		</div>,
		{ ...size },
	);
}
