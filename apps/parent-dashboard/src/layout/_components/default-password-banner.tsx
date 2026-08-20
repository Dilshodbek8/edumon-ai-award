/**
 * Persistent security nudge shown above every page in MainLayout while
 * the parent is still on the initial phone-as-password. Backend sets
 * `is_default_password = true` at parent registration and flips it to
 * `false` on the first updatePassword / resetPassword. No dismiss
 * button — banner disappears the moment the flag flips (Zustand
 * subscription re-renders MainLayout).
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/ui/icon';
import { useParentStore } from '../../store/use-parent-store';

export function DefaultPasswordBanner() {
	const { t } = useTranslation();
	const isDefault = useParentStore((s) => s.parentInfo?.is_default_password);

	if (!isDefault) return null;

	return (
		<div
			role="alert"
			style={{
				position: 'relative',
				display: 'flex',
				alignItems: 'center',
				gap: 14,
				padding: '10px 16px 10px 20px',
				background:
					'linear-gradient(90deg, var(--neon-soft-2) 0%, var(--neon-soft) 50%, transparent 100%)',
				borderBottom: '1px solid var(--neon-border)',
				animation: 'pwd-banner-in 360ms cubic-bezier(.2,.9,.2,1) both',
			}}
		>
			<style>{`
				@keyframes pwd-banner-in {
					from { opacity: 0; transform: translateY(-6px); }
					to { opacity: 1; transform: translateY(0); }
				}
				@keyframes pwd-banner-pulse {
					0%, 100% { opacity: 0.45; }
					50% { opacity: 1; }
				}
				.pwd-banner-dot { animation: pwd-banner-pulse 2s ease-in-out infinite; }
				.pwd-banner-cta { transition: background 180ms ease, box-shadow 180ms ease; }
				.pwd-banner-cta:hover {
					background: var(--neon);
					color: #06121a;
					box-shadow: 0 0 16px var(--neon-glow);
				}
			`}</style>
			<span
				aria-hidden="true"
				style={{
					position: 'absolute',
					left: 0,
					top: 0,
					bottom: 0,
					width: 3,
					background: 'var(--neon)',
					boxShadow: '0 0 10px var(--neon-glow)',
				}}
			/>
			<span
				className="pwd-banner-dot"
				aria-hidden="true"
				style={{
					display: 'inline-block',
					width: 8,
					height: 8,
					borderRadius: '50%',
					background: 'var(--neon)',
					boxShadow: '0 0 8px var(--neon-glow)',
					flexShrink: 0,
				}}
			/>
			<div className="min-w-0 flex-1">
				<div
					className="mono"
					style={{
						fontSize: 10,
						letterSpacing: '0.22em',
						color: 'var(--neon)',
						textTransform: 'uppercase',
						marginBottom: 2,
					}}
				>
					{t('XAVFSIZLIK')}
				</div>
				<div
					style={{
						fontSize: 13,
						color: 'var(--ink)',
						lineHeight: 1.35,
					}}
				>
					{t("Standart parolingizni o'zgartiring")}
				</div>
			</div>
			<Link
				to="/profile?changePassword=1"
				className="pwd-banner-cta mono"
				style={{
					padding: '7px 14px',
					borderRadius: 8,
					border: '1px solid var(--neon-border-strong)',
					background: 'transparent',
					color: 'var(--neon)',
					fontSize: 10.5,
					letterSpacing: '0.16em',
					textTransform: 'uppercase',
					textDecoration: 'none',
					whiteSpace: 'nowrap',
					display: 'inline-flex',
					alignItems: 'center',
					gap: 8,
					flexShrink: 0,
				}}
			>
				{t("Hoziroq o'zgartirish")}
				<Icon name="chev-r" size={12} />
			</Link>
		</div>
	);
}
