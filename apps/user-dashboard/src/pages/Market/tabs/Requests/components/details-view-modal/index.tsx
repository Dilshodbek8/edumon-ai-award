import { useFileUrl } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaDescription,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	CredenzaTrigger,
	EllipsesText,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Textarea,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	cn,
} from '@esm-front/shared-ui';
import { ProductRequestStatusEnum } from '@esm-front/shared/enum';
import type { TRequest } from '@esm-front/shared/types';
import {
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { productRequestsStatusOptions } from '@esm-front/shared/variables';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import type { TFunction } from 'i18next';
import {
	CalendarIcon,
	CheckCircle2Icon,
	CircleSlashIcon,
	ClockIcon,
	CoinsIcon,
	EyeIcon,
	LockIcon,
	PackageCheckIcon,
	PhoneIcon,
	ShoppingBag,
} from 'lucide-react';
import { type FC, useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { z } from 'zod';
import { useSubmitRequestHandler } from '../../_hook/useSubmitRequestHandler';

interface IProps {
	request: TRequest;
}

function updateRequestSchema(t: TFunction) {
	return z
		.object({
			note: z.string().nullish().optional(),
			status: z.string({ required_error: t('Holat majburiy maydon') }),
		})
		.superRefine(({ note, status }, ctx) => {
			if (status === ProductRequestStatusEnum.REJECTED) {
				if (!note) {
					return ctx.addIssue({
						code: 'custom',
						message: t('Majburiy maydon'),
						path: ['note'],
					});
				}
			}
		});
}

export type TUpdateRequestSchemaType = z.infer<
	ReturnType<typeof updateRequestSchema>
>;

// Canonical lifecycle order — REJECTED is a terminal branch shown separately.
// DELIVERED is the end state: admin hands the product to the student, no
// separate student-confirmation step.
const LIFECYCLE: ProductRequestStatusEnum[] = [
	ProductRequestStatusEnum.IN_PROCESS,
	ProductRequestStatusEnum.ACCEPTED,
	ProductRequestStatusEnum.DELIVERED,
];

type StatusTone = {
	label: (t: TFunction) => string;
	// Verb form shown in the picker, where the user is choosing an *action*.
	actionLabel?: (t: TFunction) => string;
	// Explanation shown as a tooltip on hover in the picker — describes what
	// this status *means* so the operator picks the right one.
	description?: (t: TFunction) => string;
	dotClass: string;
	ringClass: string;
	softBg: string;
	textClass: string;
	pulse?: boolean;
	icon: typeof ClockIcon;
};

const STATUS_TONE: Record<ProductRequestStatusEnum, StatusTone> = {
	[ProductRequestStatusEnum.IN_PROCESS]: {
		label: (t) => t('Jarayonda'),
		description: (t) => t("So'rov ko'rib chiqilmoqda"),
		dotClass: 'bg-amber-500',
		ringClass: 'ring-amber-500/30',
		softBg: 'bg-amber-500/10',
		textClass: 'text-amber-700 dark:text-amber-400',
		pulse: true,
		icon: ClockIcon,
	},
	[ProductRequestStatusEnum.ACCEPTED]: {
		label: (t) => t('Qabul qilingan'),
		actionLabel: (t) => t('Qabul qilish'),
		description: (t) =>
			t("So'rov qabul qilindi, ammo mahsulot talabaga hali yetkazilmagan"),
		dotClass: 'bg-sky-500',
		ringClass: 'ring-sky-500/30',
		softBg: 'bg-sky-500/10',
		textClass: 'text-sky-700 dark:text-sky-400',
		icon: CheckCircle2Icon,
	},
	[ProductRequestStatusEnum.DELIVERED]: {
		label: (t) => t('Yetkazib berildi'),
		actionLabel: (t) => t('Yetkazib berish'),
		description: (t) => t("Mahsulot talabaga topshirildi — so'rov yakunlandi"),
		dotClass: 'bg-emerald-500',
		ringClass: 'ring-emerald-500/30',
		softBg: 'bg-emerald-500/10',
		textClass: 'text-emerald-700 dark:text-emerald-400',
		icon: PackageCheckIcon,
	},
	[ProductRequestStatusEnum.REJECTED]: {
		label: (t) => t('Rad etilgan'),
		actionLabel: (t) => t('Rad etish'),
		description: (t) => t("So'rovni rad etish"),
		dotClass: 'bg-rose-500',
		ringClass: 'ring-rose-500/30',
		softBg: 'bg-rose-500/10',
		textClass: 'text-rose-700 dark:text-rose-400',
		icon: CircleSlashIcon,
	},
};

export const RequestsDetailsViewModal: FC<IProps> = (props) => {
	const [isOpen, setIsOpen] = useState<boolean>(false);

	const { t } = useTranslation();

	const form = useForm<TUpdateRequestSchemaType>({
		resolver: zodResolver(updateRequestSchema(t)),
		defaultValues: {
			note: props?.request?.note,
			status: props?.request?.status,
		},
	});

	useEffect(() => {
		if (props?.request) {
			reset({
				note: props.request.note,
				status: props.request.status,
			});
		}
	}, []);

	const {
		control,
		reset,
		formState: { isDirty, isValid },
		handleSubmit,
	} = form;

	const fields = useWatch<TUpdateRequestSchemaType>({ control });

	// Lock based on the *saved* status — not the in-progress picker value — so
	// selecting REJECTED still lets the user type a reason before saving.
	const serverStatus = props?.request?.status as
		| ProductRequestStatusEnum
		| undefined;
	const isLocked =
		serverStatus === ProductRequestStatusEnum.REJECTED ||
		serverStatus === ProductRequestStatusEnum.DELIVERED;

	const { handleOnSubmit, isPending } = useSubmitRequestHandler(
		props?.request?.id,
		reset,
	);

	const { url: imageUrl } = useFileUrl({
		file: props?.request?.product?.image,
		fileId: props?.request?.product?.image_id,
	});

	const currentStatus = (fields.status ||
		props?.request?.status) as ProductRequestStatusEnum;
	const tone = STATUS_TONE[currentStatus];
	const StatusIcon = tone?.icon ?? ClockIcon;

	const studentInitials = useMemo(() => {
		const first = props?.request?.student?.first_name?.[0] ?? '';
		const last = props?.request?.student?.last_name?.[0] ?? '';
		return `${first}${last}`.toUpperCase() || '•';
	}, [props?.request?.student]);

	if (!props?.request) return;

	return (
		<Form {...form}>
			<Credenza open={isOpen} onOpenChange={setIsOpen}>
				<CredenzaTrigger asChild>
					<Button
						title={t("Ko'rish")}
						onClick={() => setIsOpen(true)}
						size="icon"
						variant="ghost"
						className="size-8 rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary"
					>
						<EyeIcon size={ACTIONS_ICON_SIZE} />
					</Button>
				</CredenzaTrigger>

				<CredenzaContent className="w-full p-0 md:max-w-[560px]">
					{/* Visually hidden title/description for a11y — header replaced by custom hero */}
					<CredenzaHeader className="sr-only">
						<CredenzaTitle>{t("So'rov tafsilotlari")}</CredenzaTitle>
						<CredenzaDescription>
							{t(
								"Bu yerda siz so'rov tafsilotlarini ko'rishingiz hamda uni o'zgartirishingiz mumkin",
							)}
						</CredenzaDescription>
					</CredenzaHeader>

					<form
						onSubmit={handleSubmit(handleOnSubmit)}
						className="flex h-full flex-col"
					>
						<div className="flex-1 overflow-y-auto">
							{/* HERO — product spotlight */}
							<section className="relative overflow-hidden border-b border-border/60 bg-layout-background">
								<div
									aria-hidden
									className={cn(
										'pointer-events-none absolute inset-0 opacity-70 transition-opacity',
										tone?.softBg,
									)}
								/>
								<div
									aria-hidden
									className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br from-primary/15 to-transparent blur-3xl"
								/>
								<div
									aria-hidden
									className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-gradient-to-tr from-primary/10 to-transparent blur-3xl"
								/>

								<div className="relative px-6 pt-8 pb-6">
									<div className="mb-6 flex items-center justify-between">
										<span className="inline-flex items-center gap-2 rounded-full bg-background/60 px-3 py-1 font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground ring-1 ring-inset ring-border/60 backdrop-blur">
											<ShoppingBag className="h-3 w-3" />
											{t("So'rov")}
										</span>
										<StatusPill tone={tone} t={t} />
									</div>

									<div className="flex items-start gap-5">
										<div className="relative shrink-0">
											<div
												aria-hidden
												className={cn(
													'absolute inset-0 rounded-2xl blur-xl opacity-60',
													tone?.softBg,
												)}
											/>
											<div className="relative grid h-24 w-24 place-items-center overflow-hidden rounded-2xl bg-background shadow-[0_10px_40px_-15px_rgba(0,0,0,0.35)] ring-1 ring-inset ring-border/80">
												{imageUrl ? (
													<img
														src={imageUrl}
														alt={props?.request?.product?.title}
														loading="lazy"
														className="h-full w-full object-cover"
													/>
												) : (
													<ShoppingBag className="h-8 w-8 text-muted-foreground/60" />
												)}
											</div>
										</div>

										<div className="min-w-0 flex-1 pt-1">
											<p className="mb-1 font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
												{t('Mahsulot')}
											</p>
											<EllipsesText
												side="bottom"
												align="start"
												name={props?.request?.product?.title}
												className="block max-w-full text-balance font-medium text-foreground text-lg leading-tight tracking-tight md:text-xl"
											/>

											<div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
												<div className="flex items-baseline gap-1.5">
													<span className="font-mono font-semibold text-2xl text-foreground tabular-nums tracking-tight">
														{formatNumberWithSpace(props?.request?.product?.cost_coin)}
													</span>
													<span className="flex items-center gap-1 font-medium text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
														<CoinsIcon className="h-3 w-3" />
														{t('Coin')}
													</span>
												</div>
												<span className="hidden h-4 w-px bg-border/80 sm:block" />
												<span className="flex items-center gap-1.5 font-mono text-muted-foreground text-xs tabular-nums">
													<CalendarIcon className="h-3 w-3" />
													{formatDateLocal(props?.request?.created_at)}
												</span>
											</div>
										</div>
									</div>
								</div>
							</section>

							{/* REQUESTER */}
							<section className="px-6 py-5">
								<p className="mb-3 font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
									{t('Tomonidan')}
								</p>
								<div className="group flex items-center gap-3 rounded-xl border border-border/60 bg-background p-3 transition-all hover:border-border hover:shadow-sm">
									<div className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-primary/20 via-primary/10 to-transparent font-medium text-foreground text-sm ring-1 ring-inset ring-border/80">
										{studentInitials}
									</div>
									<div className="min-w-0 flex-1">
										<p className="truncate font-medium text-foreground text-sm">
											{`${props?.request?.student?.first_name ?? ''} ${
												props?.request?.student?.last_name ?? ''
											}`.trim()}
										</p>
										<a
											href={`tel:${props?.request?.student?.phone_number ?? ''}`}
											className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-muted-foreground text-xs tabular-nums transition-colors hover:text-primary"
											onClick={(e) => e.stopPropagation()}
										>
											<PhoneIcon className="h-3 w-3" />
											{formatPhoneNumberIntl(props?.request?.student?.phone_number ?? '')}
										</a>
									</div>
								</div>
							</section>

							{/* TIMELINE */}
							<section className="px-6 pb-5">
								<p className="mb-4 font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
									{t('Jarayon')}
								</p>
								<LifecycleTimeline current={currentStatus} t={t} />
							</section>

							{/* STATUS PICKER */}
							<section className="border-border/60 border-t px-6 py-5">
								<div className="mb-3 flex items-center justify-between">
									<p className="font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
										{t('Holatni yangilash')}
									</p>
									{isLocked && (
										<span className="inline-flex items-center gap-1 rounded-full bg-muted/60 px-2 py-0.5 font-medium text-[10px] text-muted-foreground">
											<LockIcon className="h-2.5 w-2.5" />
											{t("So'rov yakunlangan")}
										</span>
									)}
								</div>

								<FormField
									control={control}
									name="status"
									render={({ field }) => (
										<FormItem className="space-y-2">
											<FormControl>
												<StatusSegmented
													value={field.value}
													onChange={field.onChange}
													disabled={isLocked}
													t={t}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								{fields.status === ProductRequestStatusEnum.REJECTED && (
									<FormField
										control={control}
										name="note"
										render={({ field }) => (
											<FormItem className="mt-4 space-y-1.5">
												<FormLabel
													isRequired
													className="font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
												>
													{t('Rad etish sababi')}
												</FormLabel>
												<FormControl>
													<Textarea
														rows={4}
														placeholder={t('Sababini batafsil kiriting')}
														onChange={field.onChange}
														value={field.value ?? ''}
														disabled={isLocked}
														className="resize-none rounded-xl border-border/60 bg-background focus-visible:ring-2 focus-visible:ring-rose-500/40"
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								)}
							</section>
						</div>

						{/* FOOTER */}
						<CredenzaFooter className="sticky bottom-0 left-0 w-full border-border/60 border-t bg-background/80 backdrop-blur-md">
							<div className="flex w-full items-center gap-3 p-4">
								<CredenzaClose asChild>
									<Button type="button" variant="outline" full className="h-11">
										{t('Bekor qilish')}
									</Button>
								</CredenzaClose>
								<Button
									className="h-11 w-full"
									type="submit"
									disabled={!isValid || !isDirty || isLocked}
									loading={isPending}
								>
									<StatusIcon className="mr-1.5 h-4 w-4" />
									{t('Saqlash')}
								</Button>
							</div>
						</CredenzaFooter>
					</form>
				</CredenzaContent>
			</Credenza>
		</Form>
	);
};

// — Status pill with optional pulsing dot for in-flight states.
const StatusPill: FC<{ tone: StatusTone; t: TFunction }> = ({ tone, t }) => {
	if (!tone) return null;
	return (
		<span
			className={cn(
				'inline-flex items-center gap-2 rounded-full bg-background/80 px-3 py-1 font-medium text-[11px] ring-1 ring-inset backdrop-blur',
				tone.ringClass,
				tone.textClass,
			)}
		>
			<span className="relative flex h-1.5 w-1.5">
				{tone.pulse && (
					<span
						className={cn(
							'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
							tone.dotClass,
						)}
					/>
				)}
				<span
					className={cn(
						'relative inline-flex h-1.5 w-1.5 rounded-full',
						tone.dotClass,
					)}
				/>
			</span>
			{tone.label(t)}
		</span>
	);
};

// — Horizontal lifecycle timeline. Highlights state; REJECTED shown as terminal break.
const LifecycleTimeline: FC<{
	current: ProductRequestStatusEnum;
	t: TFunction;
}> = ({ current, t }) => {
	const isRejected = current === ProductRequestStatusEnum.REJECTED;
	const activeIndex = isRejected ? -1 : LIFECYCLE.indexOf(current);

	return (
		<div className="relative">
			<ol className="relative grid grid-cols-3 gap-2">
				{LIFECYCLE.map((step, i) => {
					const tone = STATUS_TONE[step];
					const isComplete = !isRejected && i < activeIndex;
					const isActive = !isRejected && i === activeIndex;
					const isPending = isRejected || i > activeIndex;

					return (
						<li key={step} className="relative flex flex-col items-center">
							{i < LIFECYCLE.length - 1 && (
								<span
									aria-hidden
									className={cn(
										'absolute top-[11px] left-[calc(50%+14px)] h-px w-[calc(100%-28px)] transition-colors',
										isComplete ? tone.dotClass : 'bg-border',
									)}
								/>
							)}
							<span
								className={cn(
									'relative z-10 flex h-[22px] w-[22px] items-center justify-center rounded-full transition-all',
									isComplete && `${tone.dotClass} text-white`,
									isActive &&
										`${tone.dotClass} shadow-[0_0_0_4px_rgba(0,0,0,0.02)] ring-4 ${tone.ringClass} text-white`,
									isPending && 'bg-muted text-muted-foreground',
								)}
							>
								{isComplete ? (
									<CheckCircle2Icon className="h-3 w-3" />
								) : (
									<span className="h-1.5 w-1.5 rounded-full bg-current" />
								)}
							</span>
							<span
								className={cn(
									'mt-2 line-clamp-1 text-center text-[10px] leading-tight tracking-tight transition-colors',
									(isComplete || isActive) && 'font-medium text-foreground',
									isPending && 'text-muted-foreground',
								)}
							>
								{tone.label(t)}
							</span>
						</li>
					);
				})}
			</ol>

			{isRejected && (
				<div className="mt-3 flex items-center gap-2 rounded-lg bg-rose-500/10 px-3 py-2 text-rose-600 text-xs ring-1 ring-inset ring-rose-500/20 dark:text-rose-400">
					<CircleSlashIcon className="h-3.5 w-3.5" />
					{t("So'rov rad etildi")}
				</div>
			)}
		</div>
	);
};

// — Segmented status picker. Two-row grid on desktop, tap-friendly on mobile.
const StatusSegmented: FC<{
	value?: string;
	onChange: (v: string) => void;
	disabled?: boolean;
	t: TFunction;
}> = ({ value, onChange, disabled, t }) => {
	const options = productRequestsStatusOptions(t);

	return (
		<div
			role="radiogroup"
			aria-disabled={disabled}
			className={cn(
				'grid grid-cols-2 gap-2 sm:grid-cols-4',
				disabled && 'pointer-events-none opacity-60',
			)}
		>
			{options.map((opt) => {
				const tone = STATUS_TONE[opt.value as ProductRequestStatusEnum];
				const Icon = tone?.icon ?? ClockIcon;
				const isActive = value === opt.value;
				const description = tone?.description?.(t);
				const button = (
					<button
						key={opt.value}
						type="button"
						role="radio"
						aria-checked={isActive}
						aria-label={tone?.actionLabel ? tone.actionLabel(t) : opt.label}
						onClick={() => onChange(opt.value)}
						className={cn(
							'group relative flex flex-col items-start gap-1.5 overflow-hidden rounded-xl border p-3 text-left transition-all',
							'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2',
							isActive
								? cn(
										'border-transparent text-foreground shadow-sm',
										tone?.softBg,
										tone?.ringClass,
										'ring-1 ring-inset',
									)
								: 'border-border/60 bg-background hover:border-border hover:bg-muted/40',
						)}
					>
						<span
							className={cn(
								'flex h-7 w-7 items-center justify-center rounded-lg transition-colors',
								isActive
									? cn(tone?.dotClass, 'text-white')
									: 'bg-muted text-muted-foreground group-hover:bg-muted/80',
							)}
						>
							<Icon className="h-3.5 w-3.5" />
						</span>
						<span
							className={cn(
								'line-clamp-1 font-medium text-xs leading-tight',
								isActive ? tone?.textClass : 'text-foreground',
							)}
						>
							{tone?.actionLabel ? tone.actionLabel(t) : opt.label}
						</span>
						{isActive && (
							<span
								aria-hidden
								className={cn(
									'absolute top-2 right-2 h-1.5 w-1.5 rounded-full',
									tone?.dotClass,
								)}
							/>
						)}
					</button>
				);

				if (!description) return <span key={opt.value}>{button}</span>;

				return (
					<Tooltip key={opt.value} delayDuration={150}>
						<TooltipTrigger asChild>{button}</TooltipTrigger>
						<TooltipContent side="top" sideOffset={6} className="max-w-[220px]">
							{description}
						</TooltipContent>
					</Tooltip>
				);
			})}
		</div>
	);
};
