import { useAuthControllerUpdatePassword } from '@esm-front/shared';
import { Button, cn, Form, FormPasswordField } from '@esm-front/shared-ui';
import { UserInfoEnum } from '@esm-front/shared/enum';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { useCallback, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useBeforeUnload } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '../../../store/useUserDataStore';
import {
	type ProfilePasswordFormSchemaType,
	profilePasswordFields,
} from '../schema';

const STRENGTH_LEVELS = [
	{ key: 'empty', barClass: 'bg-border/60' },
	{ key: 'weak', barClass: 'bg-destructive' },
	{ key: 'fair', barClass: 'bg-orange-500' },
	{ key: 'good', barClass: 'bg-yellow-500' },
	{ key: 'strong', barClass: 'bg-emerald-500' },
] as const;

function scorePassword(value: string | undefined): number {
	if (!value) return 0;
	let score = 0;
	if (value.length >= 8) score++;
	if (value.length >= 12) score++;
	if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
	if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++;
	return Math.min(score, 4);
}

export const ChangeOldPasswordForm = () => {
	const { t } = useTranslation();
	const { userData, userUpdate } = useUserStore();
	const createMutation = useAuthControllerUpdatePassword();

	const form = useForm<ProfilePasswordFormSchemaType>({
		resolver: zodResolver(profilePasswordFields(t)),
		mode: 'onChange',
		defaultValues: {
			password: undefined,
			newPassword: undefined,
			confirmPassword: undefined,
		},
	});

	const {
		handleSubmit,
		control,
		formState: { isDirty, isValid },
		reset,
	} = form;

	const newPassword = useWatch({ control, name: 'newPassword' });
	const score = useMemo(() => scorePassword(newPassword), [newPassword]);

	const STRENGTH_LABELS: Record<number, string> = {
		0: '',
		1: t('Zaif'),
		2: t("O'rtacha"),
		3: t('Yaxshi'),
		4: t('Kuchli'),
	};

	useBeforeUnload(
		useCallback(
			(event: BeforeUnloadEvent) => {
				if (isDirty) {
					event.preventDefault();
					event.returnValue = t("Saqlanmagan o'zgarishlar mavjud");
				}
			},
			[isDirty, t],
		),
	);

	const onSubmit = (data: ProfilePasswordFormSchemaType) => {
		createMutation.mutate(
			{
				data: {
					id: userData?.worker_id!,
					old_passwrd: data.password.split(' ').join(''),
					new_passwrd: data.newPassword.split(' ').join(''),
					user_type: UserInfoEnum.USER,
				},
			},
			{
				onSuccess: () => {
					toast.success(t("Parol muvaffaqiyatli o'zgartirildi"));
					// Optimistically clear the default-password flag so the
					// MainLayout banner disappears immediately. Backend has
					// already flipped it in updatePassword and busted the
					// user-info Redis cache; this just avoids waiting on
					// the next /auth/info fetch for the UI to react.
					userUpdate({ is_default_password: false });
					reset();
				},
				onError: (res) => {
					if (res instanceof AxiosError) {
						toast.error(res.response?.data?.message);
					}
				},
			},
		);
	};

	return (
		<Form {...form}>
			<form
				onSubmit={handleSubmit(onSubmit)}
				className="rounded-2xl border border-border/60 bg-card/40 p-5 backdrop-blur-sm"
				autoComplete="off"
			>
				<header className="mb-5 flex flex-col gap-1">
					<h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
						{t('Xavfsizlik')}
					</h3>
					<p className="text-xs text-muted-foreground">
						{t('Akkauntingiz parolini muntazam yangilab turing')}
					</p>
				</header>

				<div className="flex flex-col gap-4">
					<FormPasswordField
						placeholder={t('Joriy parol')}
						name="password"
						containerClassName="space-y-1"
					/>
					<div className="flex flex-col gap-2">
						<FormPasswordField
							placeholder={t('Yangi parolingizni kiriting')}
							containerClassName="space-y-1"
							name="newPassword"
						/>
						<div
							className="flex items-center gap-3"
							aria-live="polite"
							aria-label={t('Parol kuchi')}
						>
							<div className="flex flex-1 items-center gap-1">
								{[1, 2, 3, 4].map((index) => (
									<span
										key={index}
										className={cn(
											'h-1 flex-1 rounded-full transition-colors duration-200',
											index <= score ? STRENGTH_LEVELS[score].barClass : 'bg-border/40',
										)}
									/>
								))}
							</div>
							<span
								className={cn(
									'min-w-[60px] text-right text-[11px] font-medium',
									score === 0 && 'text-muted-foreground',
									score === 1 && 'text-destructive',
									score === 2 && 'text-orange-500',
									score === 3 && 'text-yellow-600 dark:text-yellow-500',
									score === 4 && 'text-emerald-600 dark:text-emerald-500',
								)}
							>
								{STRENGTH_LABELS[score]}
							</span>
						</div>
					</div>
					<FormPasswordField
						placeholder={t('Yangi parolni qayta kiriting')}
						containerClassName="space-y-1"
						name="confirmPassword"
					/>
				</div>

				<div className="mt-6 flex items-center justify-end gap-3 border-t border-border/40 pt-4">
					<Button
						type="button"
						variant="outline"
						onClick={() => reset()}
						disabled={!isDirty || createMutation.isPending}
					>
						{t('Bekor qilish')}
					</Button>
					<Button
						type="submit"
						loading={createMutation.isPending}
						disabled={!isDirty || !isValid}
					>
						{t("Parolni o'zgartirish")}
					</Button>
				</div>
			</form>
		</Form>
	);
};
