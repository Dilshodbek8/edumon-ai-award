import type React from 'react';
import { useTranslation } from 'react-i18next';

const CheckIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2.4}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		<path d="M20 6 9 17l-5-5" />
	</svg>
);

export default function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { t } = useTranslation();

	const features = [
		t('Davomat, baholar va guruhlar'),
		t('Oyliklar va moliyaviy hisob-kitob'),
		t('Real vaqtli hisobot va tahlil'),
	];

	return (
		<div className="flex min-h-screen">
			{/* Login form — left half */}
			<div className="flex w-full flex-col lg:w-1/2">{children}</div>

			{/* Brand panel — right half (lg+) */}
			<aside className="auth-aside relative hidden w-1/2 overflow-hidden lg:flex">
				<div className="auth-aside__grid" />
				<div className="auth-aside__glow" />
				<div className="auth-aside__grain" />

				<div className="relative z-10 flex h-full w-full flex-col justify-between p-12 xl:p-16">
					{/* Eyebrow / brand mark */}
					<div
						className="auth-rise flex items-center gap-3"
						style={{ animationDelay: '0.05s' }}
					>
						<span className="auth-aside__dot" />
						<span className="auth-aside__eyebrow">
							{t('Taʼlim boshqaruv tizimi')}
						</span>
					</div>

					{/* Headline + supporting copy */}
					<div className="max-w-xl">
						<h2
							className="auth-rise auth-display text-5xl text-white xl:text-6xl"
							style={{ animationDelay: '0.15s' }}
						>
							{t('Oʻquv markazingizni')}
							<br />
							{t('bitta tizimda')}
							<br />
							<span className="text-[#c4b5fd]">{t('boshqaring.')}</span>
						</h2>

						<p
							className="auth-rise mt-7 max-w-md text-[15px] leading-relaxed text-white/65"
							style={{ animationDelay: '0.28s' }}
						>
							{t(
								'Oʻquvchilar, xodimlar, moliya va hisobotlar — barchasi bir oynada, bir maromda.',
							)}
						</p>

						<ul className="mt-9 space-y-4">
							{features.map((feature, i) => (
								<li
									key={feature}
									className="auth-rise flex items-center gap-3.5 text-[15px] text-white/80"
									style={{ animationDelay: `${0.4 + i * 0.1}s` }}
								>
									<span className="auth-aside__check">
										<CheckIcon />
									</span>
									{feature}
								</li>
							))}
						</ul>
					</div>

					{/* Footer tagline */}
					<div
						className="auth-rise flex items-center gap-3 text-sm text-white/45"
						style={{ animationDelay: '0.75s' }}
					>
						<span className="h-px w-8 bg-white/25" />
						{t('Bir tizim. Butun markaz.')}
					</div>
				</div>
			</aside>
		</div>
	);
}
