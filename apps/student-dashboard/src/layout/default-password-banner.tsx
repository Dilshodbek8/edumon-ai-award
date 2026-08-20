/**
 * Persistent security nudge shown above every student page while the
 * student is still on the initial phone-as-password. Backend sets
 * `is_default_password = true` at student creation and flips it to
 * `false` on the first updatePassword / resetPassword. No dismiss
 * button — banner disappears the moment the flag flips (Zustand
 * subscription re-renders the layout).
 */
import { buttonVariants } from '@esm-front/shared-ui';
import { ChevronRight, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useStudentStore } from '../store/student-store';

export const DefaultPasswordBanner = () => {
	const { t } = useTranslation();
	const isDefault = useStudentStore((s) => s.studentData?.is_default_password);

	if (!isDefault) return null;

	return (
		<div
			role="alert"
			className="flex items-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2.5 dark:border-amber-500/30 dark:bg-amber-500/10"
		>
			<ShieldAlert
				className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
				aria-hidden="true"
			/>
			<div className="min-w-0 flex-1">
				<div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">
					{t('XAVFSIZLIK')}
				</div>
				<div className="text-[13px] leading-snug text-amber-900 dark:text-amber-100">
					{t("Standart parolingizni o'zgartiring")}
				</div>
			</div>
			<Link
				to="/profile?current=password-change"
				className={`${buttonVariants({
					variant: 'outline',
					size: 'sm',
				})} shrink-0 gap-1.5 border-amber-300 bg-white text-amber-700 hover:bg-amber-100 dark:border-amber-500/50 dark:bg-amber-500/10 dark:text-amber-200 dark:hover:bg-amber-500/20`}
			>
				{t("Hoziroq o'zgartirish")}
				<ChevronRight className="h-3.5 w-3.5" />
			</Link>
		</div>
	);
};
