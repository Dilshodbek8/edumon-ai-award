import {
	CreatorType,
	handleApiError,
	useSmsIntegrationControllerGetSmsIntegrationByFilter,
	useSmsIntegrationControllerSendSingleSms,
	useSmsTemplatesControllerGetSmsTemplatesByFilter,
	useTelegramControllerSendMessage,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	Label,
	Skeleton,
	Textarea,
	cn,
} from '@esm-front/shared-ui';
import { SmsTemplateType } from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	SmsIntegration,
	TemplatesType,
	UserDataProps,
} from '@esm-front/shared/types';
import { createMessageFromTemplate } from '@esm-front/shared/utils';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import getActiveOrganizationName from '@user-dashboard/utils/getActiveOrganizationName';
import {
	ArrowRightIcon,
	CheckCircle2Icon,
	CheckIcon,
	FileTextIcon,
	InboxIcon,
	SendIcon,
	SmartphoneIcon,
} from 'lucide-react';
import { format as dfFormat } from 'date-fns';
import {
	type Dispatch,
	type ReactNode,
	type SetStateAction,
	useEffect,
	useState,
} from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStudentStore } from '../../store/student-store';
import type { StudentSendSMSSchemaType } from './schema';

interface Props {
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
}

export function SendSMSForm({ setIsOpen }: Props) {
	const { t } = useTranslation();
	const { student } = useStudentStore();
	const { userData } = useUserStore();
	const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
		null,
	);

	const { data: smsIntegration, isLoading: isLoadingSmsIntegration } =
		useSmsIntegrationControllerGetSmsIntegrationByFilter<SmsIntegration[]>({
			organization_id: userData?.active_org_id as string,
		});

	const hasSMSIntegration = Boolean(smsIntegration?.length);
	const hasTelegram = !!student?.telegram_chat_id;

	const { mutateAsync, isPending } = useSmsIntegrationControllerSendSingleSms({
		mutation: {
			onSuccess: () => {
				reset();
				setIsOpen(false);
				setSelectedTemplateId(null);
				toast.success(t('Sms yuborildi'));
			},
			onError: (err) => handleApiError(err),
		},
	});

	const { mutateAsync: mutateAsyncTelegram, isPending: isPendingTelegram } =
		useTelegramControllerSendMessage({
			mutation: {
				onSuccess: () => {
					reset();
					setIsOpen(false);
					setSelectedTemplateId(null);
					toast.success(t('Telegram xabar sifatida yuborildi'));
				},
				onError: (err) => handleApiError(err),
			},
		});

	const form = useFormContext<StudentSendSMSSchemaType>();

	const { data, isLoading } = useSmsTemplatesControllerGetSmsTemplatesByFilter<
		APIResponse<TemplatesType>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			creator_type: CreatorType.CLIENT,
			sms_template_type: SmsTemplateType.STUDENT,
			pageable: false,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	// Belt-and-braces: even if the backend ever returns a mixed set,
	// the UI must only ever surface STUDENT-type templates here.
	const studentTemplates = (data?.data ?? []).filter(
		(template) => template?.sms_template_type === SmsTemplateType.STUDENT,
	);

	const { handleSubmit, reset, control, setValue, watch } = form;
	const smsSendProvider = watch('smsSendProvider');

	// Auto-correct the channel once we know what's actually available.
	// If SMS integration is missing, fall back to Telegram (when possible).
	// If Telegram was selected but the student has no chat id, fall back to SMS.
	useEffect(() => {
		if (isLoadingSmsIntegration) return;
		if (smsSendProvider === 'sms' && !hasSMSIntegration && hasTelegram) {
			setValue('smsSendProvider', 'telegram', { shouldValidate: true });
			return;
		}
		if (smsSendProvider === 'telegram' && !hasTelegram && hasSMSIntegration) {
			setValue('smsSendProvider', 'sms', { shouldValidate: true });
		}
	}, [
		isLoadingSmsIntegration,
		hasSMSIntegration,
		hasTelegram,
		smsSendProvider,
		setValue,
	]);

	function onSubmit(data: StudentSendSMSSchemaType) {
		if (data?.smsSendProvider === 'telegram') {
			mutateAsyncTelegram({
				data: {
					messages: [
						{
							//@ts-expect-error
							telegram_chat_id: student?.telegram_chat_id!,
							text: data.description,
						},
					],
				},
			});
		} else {
			mutateAsync({
				data: {
					mobile_phone: student?.phone_number as string,
					message: data.description,
					branch_id: userData?.active_branch_id as string,
					organization_id: userData?.active_org_id as string,
				},
			});
		}
	}

	const studentTemplatePlaceholders = {
		STUDENT_NAME:
			`${student?.first_name ?? ''} ${student?.last_name ?? ''}`.trim(),
		STUDENT_DEBT:
			student?.balance && student?.balance < 0
				? String(Number.parseInt(`${student?.balance}`))
				: '0',
		STUDENT_BALANCE: student?.balance?.toString() || '0',
		GENERAL_EC: getActiveOrganizationName(userData as UserDataProps),
		GENERAL_DATE: dfFormat(new Date(), 'dd.MM.yyyy HH:mm'),
	};

	function handleSetTemplateToDescription(template: {
		id: string;
		template_text: string;
	}) {
		const message = createMessageFromTemplate(
			template.template_text,
			studentTemplatePlaceholders,
		);
		setValue('description', message, {
			shouldDirty: true,
			shouldValidate: true,
		});
		setSelectedTemplateId(template.id);
	}

	function handleChannelSelect(next: 'sms' | 'telegram') {
		if (next === 'sms' && !hasSMSIntegration) return;
		if (next === 'telegram' && !hasTelegram) return;
		setValue('smsSendProvider', next, {
			shouldDirty: true,
			shouldValidate: true,
		});
	}

	return (
		<form
			className="flex h-full flex-col justify-between gap-2 overflow-y-auto"
			onSubmit={handleSubmit(onSubmit)}
		>
			<div className="my-2 flex h-full flex-col gap-5 px-4">
				{/* Channel selector — card-style, matches group flow */}
				<div className="space-y-2">
					<Label className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
						{t('Xabar yuborish turi')}
					</Label>
					<div className="grid grid-cols-2 gap-3">
						<ChannelCard
							active={smsSendProvider === 'sms'}
							disabled={!hasSMSIntegration || isLoadingSmsIntegration}
							label="SMS"
							icon={<SmartphoneIcon className="h-4 w-4" />}
							onClick={() => handleChannelSelect('sms')}
							description={
								hasSMSIntegration ? (
									<span className="text-muted-foreground">
										{t('SMS sifatida yuborish')}
									</span>
								) : (
									<span className="text-destructive">
										{t('Integratsiya faollashtirilmagan')}
									</span>
								)
							}
						/>
						<ChannelCard
							active={smsSendProvider === 'telegram'}
							disabled={!hasTelegram}
							label="Telegram"
							icon={<SendIcon className="h-4 w-4" />}
							onClick={() => handleChannelSelect('telegram')}
							description={
								hasTelegram ? (
									<span className="text-muted-foreground">
										{t('Telegram orqali yuborish')}
									</span>
								) : (
									<span className="text-destructive">{t('Telegram ulanmagan')}</span>
								)
							}
						/>
					</div>

					{/* SMS integration hint — mirrors the group flow */}
					{!isLoadingSmsIntegration && !hasSMSIntegration && (
						<div className="mt-1 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 dark:border-amber-900/50 dark:bg-amber-950/30">
							<span className="text-amber-700 text-xs dark:text-amber-400">
								{t('SMS integratsiya faollashtirilmagan')} —{' '}
								<Link
									to="/integrations?current=sms-integration"
									className="font-medium underline underline-offset-2 hover:no-underline"
								>
									{t('Faollashtirish')}
								</Link>
							</span>
						</div>
					)}
				</div>

				{/* Message textarea with header */}
				<div className="space-y-2">
					<div className="flex items-center justify-between">
						<Label className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
							{t('Xabar matni')}
						</Label>
						{selectedTemplateId ? (
							<span className="flex items-center gap-1 font-medium text-[11px] text-primary">
								<CheckCircle2Icon className="h-3 w-3" />
								{t('Shablondan olindi')}
							</span>
						) : null}
					</div>
					<FormField
						control={control}
						name="description"
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<Textarea
										placeholder={t(
											'Xabarni shu yerga yozing yoki pastdagi tayyor shablonlardan birini tanlang',
										)}
										{...field}
										onChange={(e) => {
											field.onChange(e);
											if (selectedTemplateId) setSelectedTemplateId(null);
										}}
										className="min-h-[140px]"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				{/* OR divider */}
				<div className="relative flex items-center">
					<div className="flex-1 border-border/60 border-t border-dashed" />
					<span className="mx-3 font-semibold text-[10px] text-muted-foreground uppercase tracking-[0.15em]">
						{t('yoki shablondan tanlang')}
					</span>
					<div className="flex-1 border-border/60 border-t border-dashed" />
				</div>

				{/* Templates header */}
				<div className="flex items-start justify-between gap-3">
					<div className="flex items-start gap-2.5">
						<div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
							<FileTextIcon className="h-3.5 w-3.5" />
						</div>
						<div>
							<Label className="block font-semibold text-foreground text-xs uppercase tracking-wide">
								{t('Tayyor shablonlar')}
							</Label>
							<p className="mt-0.5 text-[11px] text-muted-foreground leading-snug">
								{t('Birini bosing — xabar matni avtomatik toʻldiriladi')}
							</p>
						</div>
					</div>
					{!isLoading && studentTemplates.length ? (
						<span className="rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 font-medium text-[10px] text-muted-foreground tabular-nums">
							{studentTemplates.length}
						</span>
					) : null}
				</div>

				{/* Templates list */}
				{isLoading ? (
					<div className="space-y-2">
						{Array.from({ length: 3 }).map((_, index) => (
							<Skeleton key={index} className="h-14 w-full rounded-xl" />
						))}
					</div>
				) : !studentTemplates.length ? (
					<div className="rounded-xl border border-border/60 border-dashed bg-muted/20 px-4 py-6 text-center">
						<div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
							<InboxIcon className="h-4 w-4 text-muted-foreground" />
						</div>
						<p className="font-medium text-sm">{t('Shablonlar mavjud emas')}</p>
						<p className="mt-1 text-muted-foreground text-xs">
							{t('Talabalar uchun tayyor shablonlar qoʻshilmagan')}
						</p>
					</div>
				) : (
					<div className="space-y-2 pb-2">
						{studentTemplates.map((suggest, index) => {
							const isSelected = selectedTemplateId === suggest?.id;
							return (
								<button
									type="button"
									key={suggest?.id}
									onClick={() =>
										handleSetTemplateToDescription({
											id: suggest?.id as string,
											template_text: suggest?.template_text as string,
										})
									}
									className={cn(
										'group relative flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all',
										isSelected
											? 'border-primary bg-primary/5 shadow-primary/10 shadow-sm'
											: 'border-border/60 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-muted/40 hover:shadow-sm',
									)}
								>
									<div
										className={cn(
											'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-semibold text-[11px] tabular-nums transition-colors',
											isSelected
												? 'bg-primary text-primary-foreground'
												: 'bg-muted text-muted-foreground group-hover:bg-primary/15 group-hover:text-primary',
										)}
									>
										{isSelected ? <CheckIcon className="h-3.5 w-3.5" /> : index + 1}
									</div>
									<p className="line-clamp-3 flex-1 text-foreground text-sm leading-relaxed">
										{suggest?.template_text}
									</p>
									<ArrowRightIcon
										className={cn(
											'mt-1 h-3.5 w-3.5 shrink-0 transition-all',
											isSelected
												? 'text-primary'
												: 'text-muted-foreground/40 group-hover:translate-x-0.5 group-hover:text-primary',
										)}
									/>
								</button>
							);
						})}
					</div>
				)}
			</div>

			<CredenzaFooter className="sticky bottom-0 left-0 w-full border-t bg-background">
				<div className="flex w-full justify-center gap-4 p-4 align-middle">
					<CredenzaClose asChild>
						<Button
							type="reset"
							disabled={isPending || isPendingTelegram}
							variant="outline"
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						className="w-full"
						loading={isPending || isPendingTelegram}
						disabled={!hasSMSIntegration && !hasTelegram}
						icon={<SendIcon className="h-4 w-4" />}
						type="submit"
					>
						{t('Yuborish')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}

interface ChannelCardProps {
	readonly active: boolean;
	readonly disabled?: boolean;
	readonly label: string;
	readonly description: ReactNode;
	readonly icon: ReactNode;
	readonly onClick: () => void;
}

function ChannelCard({
	active,
	disabled,
	label,
	description,
	icon,
	onClick,
}: ChannelCardProps) {
	return (
		<button
			type="button"
			disabled={disabled}
			onClick={onClick}
			className={cn(
				'relative flex items-start gap-3 rounded-xl border-2 p-3 text-left transition-all',
				active
					? 'border-primary bg-primary/5 shadow-primary/10 shadow-sm'
					: 'border-border/60 hover:border-border hover:bg-muted/30',
				disabled &&
					'cursor-not-allowed opacity-50 hover:border-border/60 hover:bg-transparent',
			)}
		>
			<div
				className={cn(
					'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
					active
						? 'bg-primary text-primary-foreground'
						: 'bg-muted text-muted-foreground',
				)}
			>
				{icon}
			</div>
			<div className="min-w-0">
				<p className="font-medium text-sm">{label}</p>
				<div className="mt-0.5 text-xs leading-snug">{description}</div>
			</div>
			{active && (
				<div className="absolute top-2.5 right-2.5">
					<div className="h-2 w-2 rounded-full bg-primary" />
				</div>
			)}
		</button>
	);
}
