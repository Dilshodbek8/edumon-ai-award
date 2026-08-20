import {
	CreatorType,
	handleApiError,
	type SmsIntegrationEntity,
	type TelegramMessage,
	type TelegramMessageTelegramChatId,
	useSmsIntegrationControllerGetSmsIntegrationByFilter,
	useSmsIntegrationControllerSendBatchSms,
	useSmsTemplatesControllerGetSmsTemplatesByFilter,
	useTelegramControllerSendMessage,
} from '@esm-front/shared';
import {
	Button,
	buttonVariants,
	cn,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	CredenzaTrigger,
	DataTable,
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	type ExtendedColumnDef,
	Form,
	FormControl,
	FormField,
	FormItem,
	HintCoverInfo,
	Label,
	Skeleton,
	Switch,
	Textarea,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { SmsTemplateType } from '@esm-front/shared';
import type {
	GroupStudent,
	SmsIntegration,
	TemplatesType,
	UserDataProps,
} from '@esm-front/shared/types';
import { createMessageFromTemplate } from '@esm-front/shared/utils';

import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import getActiveOrganizationName from '@user-dashboard/utils/getActiveOrganizationName';
import {
	ArrowRightIcon,
	CheckCircle2Icon,
	CheckIcon,
	FileTextIcon,
	InboxIcon,
	MessageCircleIcon,
	MessageSquareIcon,
	SendIcon,
	SmartphoneIcon,
	UsersIcon,
} from 'lucide-react';
import { format as dfFormat } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import useGroupInfo from '../../_shared/store/use-group-info';
import { type SendGroupSmsSchema, sendGroupSmsSchema } from './_schema';
import { formatLessonDays, formatLessonTimes } from './utils/set-message';

interface Props {
	groupStudents: Array<GroupStudent>;
}

export default function SendSmsToGroup({ groupStudents }: Props) {
	const { t } = useTranslation();
	const { groupInfo } = useGroupInfo();
	const [open, setOpen] = useState<boolean>(false);
	const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
	const { userData } = useUserStore();

	const { data: smsIntegration, isLoading: isLoadingSmsIntegration } =
		useSmsIntegrationControllerGetSmsIntegrationByFilter<SmsIntegration[]>({
			organization_id: userData?.active_org_id as string,
		});

	const hasSMSIntegration = smsIntegration?.length;

	const [messageType, setMessageType] = useState<'sms' | 'telegram'>(
		hasSMSIntegration ? 'sms' : 'telegram',
	);

	const initialSelectedStudents = useMemo(() => {
		const hasTelegramStudents = groupStudents?.some(
			(student) => student?.student?.telegram_chat_id,
		);

		return groupStudents?.reduce(
			(acc, student) => {
				// Pre-select students with Telegram if any exist, otherwise select all
				acc[student?.student?.id] = hasTelegramStudents
					? !!student?.student?.telegram_chat_id
					: true;
				return acc;
			},
			{} as Record<string, boolean>,
		);
	}, [groupStudents]);

	const [selectedStudents, setSelectedStudents] = useState<
		Record<string, boolean>
	>({});
	const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
		null,
	);

	const { mutateAsync: sendTelegramMessage, isPending: isTelegramPending } =
		useTelegramControllerSendMessage({
			mutation: {
				onSuccess: () => {
					setOpen(false);
					setConfirmOpen(false);
					form.reset();
					setSelectedTemplateId(null);
					toast.success(t('Muvaffaqiyatli yuborildi'));
				},
				onError: (err) => handleApiError(err),
			},
		});

	const { mutateAsync: sendSms, isPending: isSmsPending } =
		useSmsIntegrationControllerSendBatchSms({
			mutation: {
				onSuccess: () => {
					setOpen(false);
					setConfirmOpen(false);
					form.reset();
					setSelectedTemplateId(null);
					toast.success(t('Muvaffaqiyatli yuborildi'));
				},
				onError: (err) => handleApiError(err),
			},
		});

	const form = useForm<SendGroupSmsSchema>({
		resolver: zodResolver(sendGroupSmsSchema(t)),
		mode: 'onChange',
		defaultValues: {
			message: '',
		},
	});

	const { data, isLoading: isLoadingTemplates } =
		useSmsTemplatesControllerGetSmsTemplatesByFilter<APIResponse<TemplatesType>>(
			{
				branch_id: userData?.active_branch_id as string,
				creator_type: CreatorType.CLIENT,
				sms_template_type: SmsTemplateType.GROUP,
				pageable: false,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id && !!open,
				},
			},
		);

	const {
		formState: { isDirty },
		control,
		handleSubmit,
		reset,
		getValues,
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setOpen(modalState);
			form.reset();
		},
	});

	function handleSendSmsGroup() {
		setOpen(true);
		form.reset({
			message: undefined,
		});
		setSelectedTemplateId(null);
	}

	const groupSMSPlaceholders = {
		GROUP_NAME: groupInfo?.name as string,
		GROUP_PRICE: groupInfo?.course_cost ? String(groupInfo.course_cost) : '',
		GROUP_TEACHER: `${groupInfo?.teacher?.first_name} ${groupInfo?.teacher?.last_name}`,
		GROUP_ROOM: groupInfo?.room?.name as string,
		GROUP_LESSON_DAYS: formatLessonDays(groupInfo?.class_days || [])
			.split(', ')
			.map((day) => t(day))
			.join(', '),
		GROUP_LESSON_TIMES: formatLessonTimes(groupInfo?.class_days || []),
		GROUP_COURSE_NAME: groupInfo?.course?.name as string,
		GENERAL_EC: getActiveOrganizationName(userData as UserDataProps),
		GENERAL_DATE: dfFormat(new Date(), 'dd.MM.yyyy HH:mm'),
	};

	// Check if any selected student has telegram chat ID
	const hasTelegramStudents = useMemo(
		() =>
			groupStudents?.some(
				(student) =>
					selectedStudents[student?.student?.id] &&
					student?.student?.telegram_chat_id,
			),
		[groupStudents, selectedStudents],
	);

	// submit handler for first step
	function onSubmit(_values: SendGroupSmsSchema) {
		// Set message type to telegram if there are any telegram students selected
		setMessageType(hasTelegramStudents ? 'telegram' : 'sms');
		setConfirmOpen(true);
	}

	const selectedRecipients = groupStudents?.filter(
		(student) => selectedStudents[student?.student?.id],
	);

	const messageText = getValues('message');

	// Telegram recipients with selected students
	const telegramRecipients = groupStudents?.reduce<TelegramMessage[]>(
		(acc, { student }) => {
			const isSelected = selectedStudents[student?.id];
			const chatId = student?.telegram_chat_id;

			if (isSelected && chatId) {
				acc.push({
					telegram_chat_id: chatId as unknown as TelegramMessageTelegramChatId,
					text: messageText,
				});
			}

			return acc;
		},
		[],
	);

	// SMS recipients with selected students
	const smsRecipients = selectedRecipients.map((student) => ({
		to: student.student.phone_number,
		text: messageText,
	}));

	async function onConfirmSend() {
		const isTelegram = messageType === 'telegram';

		if (!Object.values(selectedStudents).some((value) => value)) {
			toast.error(t('Iltimos, kamida bir foydalanuvchini tanlang'));
			return;
		}

		if (isTelegram) {
			await sendTelegramMessage({
				data: {
					messages: telegramRecipients as unknown as TelegramMessage[],
				},
			});
			return;
		}

		if (!userData?.active_branch_id || !userData?.active_org_id) {
			throw new Error('Missing branch or organization ID');
		}

		await sendSms({
			data: {
				branch_id: userData.active_branch_id,
				organization_id: userData.active_org_id,
				messages: smsRecipients,
				integration: undefined as unknown as SmsIntegrationEntity,
			},
		});
	}

	function replacePlaceholders(template: { id: string; template_text: string }) {
		const message = createMessageFromTemplate(
			template.template_text,
			groupSMSPlaceholders,
		);
		reset({
			message,
		});
		setSelectedTemplateId(template.id);
	}

	function toggleStudentSelection(studentId: string) {
		setSelectedStudents((prev) => ({
			...prev,
			[studentId]: !prev[studentId],
		}));
	}

	// Set default message type based on Telegram availability
	useEffect(() => {
		const hasAnyTelegramStudents = groupStudents?.some(
			(student) => student?.student?.telegram_chat_id,
		);

		if (hasAnyTelegramStudents && initialSelectedStudents) {
			setMessageType('telegram');
			setSelectedStudents(initialSelectedStudents);
		}
	}, [groupStudents, initialSelectedStudents]);

	const isPending = isSmsPending || isTelegramPending;

	const columns: ExtendedColumnDef<GroupStudent, string>[] = [
		{
			accessorKey: 'order',
			header: '№',
			cell: ({ row }) => row.index + 1,
			cellId: '0',
			width: 40,
		},
		{
			accessorKey: 'student_id',
			header: 'F.I.SH',
			cell: ({ row }) => (
				<p className="font-normal text-sm">
					{row.original.student.first_name} {row.original.student.last_name}
				</p>
			),
			cellId: '1',
		},
		{
			accessorKey: 'actions',
			header: '',
			cell: ({ row }) => (
				<Switch
					disabled={
						messageType === 'telegram' && !row.original.student.telegram_chat_id
					}
					checked={selectedStudents[row.original.student.id]}
					onCheckedChange={() => toggleStudentSelection(row.original.student.id)}
				/>
			),
			cellId: '2',
			width: 60,
		},
	];

	if (!groupStudents?.length) {
		return null;
	}

	return (
		<Form {...form}>
			<Credenza open={open} onOpenChange={handleStateChange}>
				<CredenzaTrigger asChild>
					<Button
						onClick={handleSendSmsGroup}
						icon={<MessageCircleIcon className="h-4 w-4" />}
						className="w-max"
					>
						{t('Guruhga xabar yuborish')}
					</Button>
				</CredenzaTrigger>
				<CredenzaContent className="px-0 pb-0 sm:max-w-md max-w-full h-full">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<MessageCircleIcon className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t('Guruhga xabar yuborish')}
						</CredenzaTitle>
					</CredenzaHeader>

					<form
						className="flex h-full flex-col justify-around gap-2 overflow-y-auto"
						onSubmit={handleSubmit(onSubmit)}
					>
						<div className="my-2 h-full px-4">
							<div className="space-y-2">
								<div className="flex items-center justify-between">
									<Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
										{t('Xabar matni')}
									</Label>
									{selectedTemplateId ? (
										<span className="flex items-center gap-1 text-[11px] font-medium text-primary">
											<CheckCircle2Icon className="h-3 w-3" />
											{t('Shablondan olindi')}
										</span>
									) : null}
								</div>
								<FormField
									control={control}
									name="message"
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
													className="min-h-[150px]"
												/>
											</FormControl>
										</FormItem>
									)}
								/>
							</div>

							{/* OR divider — single clearest signal that templates are an alternative */}
							<div className="relative my-5 flex items-center">
								<div className="flex-1 border-t border-dashed border-border/60" />
								<span className="mx-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
									{t('yoki shablondan tanlang')}
								</span>
								<div className="flex-1 border-t border-dashed border-border/60" />
							</div>

							{/* Templates section header */}
							<div className="mb-3 flex items-start justify-between gap-3">
								<div className="flex items-start gap-2.5">
									<div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
										<FileTextIcon className="h-3.5 w-3.5" />
									</div>
									<div>
										<Label className="block text-xs font-semibold uppercase tracking-wide text-foreground">
											{t('Tayyor shablonlar')}
										</Label>
										<p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
											{t('Birini bosing — xabar matni avtomatik toʻldiriladi')}
										</p>
									</div>
								</div>
								{!isLoadingTemplates && data?.data?.length ? (
									<span className="rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
										{data.data.length}
									</span>
								) : null}
							</div>

							{/* Templates list */}
							{isLoadingTemplates ? (
								<div className="space-y-2">
									{Array.from({ length: 4 }).map((_, index) => (
										<Skeleton key={index} className="h-14 w-full rounded-xl" />
									))}
								</div>
							) : !data?.data?.length ? (
								<div className="rounded-xl border border-dashed border-border/60 bg-muted/20 px-4 py-6 text-center">
									<div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
										<InboxIcon className="h-4 w-4 text-muted-foreground" />
									</div>
									<p className="text-sm font-medium">{t('Shablonlar mavjud emas')}</p>
									<p className="mt-1 text-xs text-muted-foreground">
										{t('Bu guruh uchun tayyor shablonlar qoʻshilmagan')}
									</p>
								</div>
							) : (
								<div className="space-y-2 pb-2">
									{data.data.map((suggest, index) => {
										const isSelected = selectedTemplateId === suggest?.id;
										return (
											<button
												type="button"
												key={suggest?.id}
												onClick={() =>
													replacePlaceholders({
														id: suggest?.id as string,
														template_text: suggest?.template_text as string,
													})
												}
												className={cn(
													'group relative flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all',
													isSelected
														? 'border-primary bg-primary/5 shadow-sm shadow-primary/10'
														: 'border-border/60 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-muted/40 hover:shadow-sm',
												)}
											>
												<div
													className={cn(
														'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold tabular-nums transition-colors',
														isSelected
															? 'bg-primary text-primary-foreground'
															: 'bg-muted text-muted-foreground group-hover:bg-primary/15 group-hover:text-primary',
													)}
												>
													{isSelected ? <CheckIcon className="h-3.5 w-3.5" /> : index + 1}
												</div>
												<p className="line-clamp-3 flex-1 text-sm leading-relaxed text-foreground">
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
						<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
							<div className="flex w-full justify-center gap-4 p-4 align-middle">
								<CredenzaClose asChild>
									<Button
										type="reset"
										disabled={isPending}
										variant="outline"
										className="w-full shadow-none hover:bg-background"
									>
										{t('Bekor qilish')}
									</Button>
								</CredenzaClose>
								<Button className="w-full" loading={isPending} type="submit">
									{t('Keyingisi')}
								</Button>
							</div>
						</CredenzaFooter>
					</form>
				</CredenzaContent>
			</Credenza>

			{/* Confirmation Dialog */}
			<Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
				<DialogContent className="px-0 pb-0 max-w-4xl w-full max-h-[calc(100vh-2rem)] overflow-y-auto">
					<DialogHeader className="px-5 pt-1 pb-4 border-b">
						<div className="flex items-center gap-3">
							<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
								<CheckCircle2Icon className="h-5 w-5" />
							</div>
							<div>
								<DialogTitle className="text-base font-semibold">
									{t('Xabar yuborishni tasdiqlash')}
								</DialogTitle>
								<p className="text-xs text-muted-foreground mt-0.5">
									{t('Quyidagi xabar guruh aʼzolariga yuboriladi')}
								</p>
							</div>
						</div>
					</DialogHeader>

					<div className="px-5 pb-4 space-y-5">
						{/* Message Preview Card */}
						<div className="rounded-xl border border-border/60 bg-muted/30 overflow-hidden">
							<div className="flex items-center gap-2 px-4 py-2.5 border-b border-border/40 bg-muted/50">
								<MessageSquareIcon className="h-3.5 w-3.5 text-muted-foreground" />
								<span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
									{t('Xabar matni')}
								</span>
							</div>
							<div className="px-4 py-3">
								<p className="text-sm leading-relaxed whitespace-pre-wrap">
									{getValues('message')}
								</p>
							</div>
						</div>

						{/* Channel Selector Cards */}
						<div>
							<Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2.5 block">
								{t('Xabar turi')}
							</Label>
							<div className="grid grid-cols-2 gap-3">
								{/* SMS Card */}
								<button
									type="button"
									disabled={!hasSMSIntegration || isLoadingSmsIntegration}
									onClick={() => setMessageType('sms')}
									className={cn(
										'relative flex items-start gap-3 rounded-xl border-2 p-3.5 text-left transition-all',
										messageType === 'sms'
											? 'border-primary bg-primary/5 shadow-sm shadow-primary/10'
											: 'border-border/60 hover:border-border hover:bg-muted/30',
										(!hasSMSIntegration || isLoadingSmsIntegration) &&
											'opacity-50 cursor-not-allowed hover:bg-transparent hover:border-border/60',
									)}
								>
									<div
										className={cn(
											'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
											messageType === 'sms'
												? 'bg-primary text-primary-foreground'
												: 'bg-muted text-muted-foreground',
										)}
									>
										<SmartphoneIcon className="h-4 w-4" />
									</div>
									<div className="min-w-0">
										<p className="text-sm font-medium">SMS</p>
										{hasSMSIntegration ? (
											<p className="text-xs text-muted-foreground mt-0.5">
												{t('Barcha talabalarga yuborish')}
											</p>
										) : (
											<p className="text-xs text-destructive mt-0.5">
												{t('Integratsiya faollashtirilmagan')}
											</p>
										)}
									</div>
									{messageType === 'sms' && (
										<div className="absolute top-2.5 right-2.5">
											<div className="h-2 w-2 rounded-full bg-primary" />
										</div>
									)}
								</button>

								{/* Telegram Card */}
								<button
									type="button"
									disabled={!hasTelegramStudents}
									onClick={() => setMessageType('telegram')}
									className={cn(
										'relative flex items-start gap-3 rounded-xl border-2 p-3.5 text-left transition-all',
										messageType === 'telegram'
											? 'border-primary bg-primary/5 shadow-sm shadow-primary/10'
											: 'border-border/60 hover:border-border hover:bg-muted/30',
										!hasTelegramStudents &&
											'opacity-50 cursor-not-allowed hover:bg-transparent hover:border-border/60',
									)}
								>
									<div
										className={cn(
											'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
											messageType === 'telegram'
												? 'bg-primary text-primary-foreground'
												: 'bg-muted text-muted-foreground',
										)}
									>
										<SendIcon className="h-4 w-4" />
									</div>
									<div className="min-w-0">
										<p className="text-sm font-medium">Telegram</p>
										{hasTelegramStudents ? (
											<p className="text-xs text-muted-foreground mt-0.5">
												{t('faqat Telegram roʻyxatdan oʻtganlar uchun')}
											</p>
										) : (
											<p className="text-xs text-destructive mt-0.5">
												{t('Telegram foydalanuvchilari topilmadi')}
											</p>
										)}
									</div>
									{messageType === 'telegram' && (
										<div className="absolute top-2.5 right-2.5">
											<div className="h-2 w-2 rounded-full bg-primary" />
										</div>
									)}
								</button>
							</div>

							{/* SMS Integration Hint */}
							{!hasSMSIntegration && (
								<div className="mt-2.5 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 dark:border-amber-900/50 dark:bg-amber-950/30">
									<HintCoverInfo contentClassName="space-y-3 w-full max-w-sm">
										<h1 className="text-base font-semibold">
											{t('SMS integratsiya mavjud emas')}
										</h1>
										<p className="text-sm font-normal">
											{t(
												"Ushbu filialda hali hech qanday SMS integratsiya faollashtirilmagan. SMS Integratsiyalar bo'limidan yangi integratsiya qo'shishingiz mumkun",
											)}
										</p>
										<Link
											className={buttonVariants({ variant: 'default', size: 'sm' })}
											to="/integrations?current=sms-integration"
										>
											{t('Faollashtirish')}
										</Link>
									</HintCoverInfo>
									<span className="text-xs text-amber-700 dark:text-amber-400">
										{t('SMS integratsiya faollashtirilmagan')} —{' '}
										<Link
											to="/integrations?current=sms-integration"
											className="underline underline-offset-2 font-medium hover:no-underline"
										>
											{t('Faollashtirish')}
										</Link>
									</span>
								</div>
							)}
						</div>

						{/* Recipients Section */}
						<div>
							<div className="flex items-center justify-between mb-2.5">
								<Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
									{t('Qabul qiluvchilar')}
								</Label>
								<div className="flex items-center gap-1.5 text-xs text-muted-foreground">
									<UsersIcon className="h-3.5 w-3.5" />
									<span>
										{Object.values(selectedStudents).filter(Boolean).length} /{' '}
										{groupStudents?.length} {t('tanlangan')}
									</span>
								</div>
							</div>
							<div className="rounded-xl border border-border/60 overflow-hidden">
								<DataTable columns={columns} data={groupStudents} />
							</div>
						</div>
					</div>

					<DialogFooter className="sticky z-50 bottom-0 left-0 w-full bg-background/95 backdrop-blur-sm border-t">
						<div className="flex w-full justify-end gap-3 px-5 py-3.5">
							<Button
								variant="outline"
								className="shadow-none hover:bg-muted/50"
								onClick={() => setConfirmOpen(false)}
							>
								{t('Bekor qilish')}
							</Button>
							<Button
								loading={isPending}
								onClick={onConfirmSend}
								icon={<SendIcon className="h-4 w-4" />}
							>
								{t('Yuborish')} (
								{Object.values(selectedStudents).filter(Boolean).length})
							</Button>
						</div>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</Form>
	);
}
