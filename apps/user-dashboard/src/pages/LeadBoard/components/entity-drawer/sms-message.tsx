import {
	CreatorType,
	handleApiError,
	type SingleSmsDto,
	useSmsIntegrationControllerSendSingleSms,
	useSmsTemplatesControllerGetSmsTemplatesByFilter,
} from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	CredenzaTrigger,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	Textarea,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { SmsTemplateType } from '@esm-front/shared';
import type {
	EntType,
	TemplatesType,
	UserDataProps,
} from '@esm-front/shared/types';
import { createMessageFromTemplate } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { format as dfFormat } from 'date-fns';
import { MessageCircleIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../../store/useUserDataStore';
import getActiveOrganizationName from '../../../../utils/getActiveOrganizationName';
import { type SendLeadSmsSchema, sendLeadSMSSchema } from './schema';

interface Props {
	readonly lead: EntType;
}

export function SendSmsToLead({ lead }: Props) {
	const { t } = useTranslation();
	const [open, setOpen] = useState<boolean>(false);

	const form = useForm<SendLeadSmsSchema>({
		resolver: zodResolver(sendLeadSMSSchema(t)),
		mode: 'all',
		defaultValues: {
			message: '',
		},
	});

	const {
		formState: { isValid, isDirty },
		control,
		handleSubmit,
		reset,
	} = form;

	const message = useWatch({
		control,
		name: 'message',
	});

	const { userData } = useUserStore();
	const { mutateAsync, isPending } = useSmsIntegrationControllerSendSingleSms({
		mutation: {
			onSuccess: () => {
				reset();
				setOpen(false);
				toast.success(t('Sms yuborildi'));
			},
			onError: (err) => handleApiError(err),
		},
	});

	const { data, isLoading } = useSmsTemplatesControllerGetSmsTemplatesByFilter<
		APIResponse<TemplatesType>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			creator_type: CreatorType.CLIENT,
			sms_template_type: SmsTemplateType?.LEAD,
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id && !!open,
			},
		},
	);

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setOpen(modalState);
			form.reset();
		},
	});

	function onSubmit(data: SendLeadSmsSchema) {
		const payload: SingleSmsDto = {
			mobile_phone: lead?.phone_number as string,
			message: data.message,
			branch_id: userData?.active_branch_id as string,
			organization_id: userData?.active_org_id as string,
		};

		mutateAsync({ data: payload });
	}

	const leadTemplatePlaceholders = {
		LEAD_NAME: `${lead?.name} ${lead?.surname}`,
		GENERAL_EC: getActiveOrganizationName(userData as UserDataProps),
		GENERAL_DATE: dfFormat(new Date(), 'dd.MM.yyyy HH:mm'),
	};

	function handleSmsTemplateClick(template: TemplatesType) {
		const message = createMessageFromTemplate(
			template?.template_text,
			leadTemplatePlaceholders,
		);
		reset({
			message,
		});
	}

	return (
		<Form {...form}>
			<Credenza
				open={open}
				onOpenChange={(currentState) => handleStateChange(currentState)}
			>
				<CredenzaTrigger asChild>
					<Button
						className="mt-4 h-max w-max"
						variant="outline"
						type="button"
						title={t('Mijozga xabar yuborish')}
						size="icon"
					>
						<MessageCircleIcon width={16} height={16} className="text-primary" />
					</Button>
				</CredenzaTrigger>
				<CredenzaContent className="px-0 pb-0 lg:max-w-md max-w-full">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<MessageCircleIcon className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t('Mijozga sms yuborish')}
						</CredenzaTitle>
					</CredenzaHeader>

					<form
						onSubmit={handleSubmit(onSubmit)}
						className="flex h-full flex-col justify-around"
					>
						<div className="flex h-full flex-col gap-3 px-4">
							<FormField
								control={control}
								name="message"
								render={({ field }) => (
									<FormItem className="w-full space-y-1">
										<FormLabel htmlFor="message" isRequired>
											{t('Xabar')}
										</FormLabel>
										<FormControl>
											<Textarea
												rows={4}
												id="message"
												placeholder={t('Xabarni kiriting')}
												{...field}
											/>
										</FormControl>
									</FormItem>
								)}
							/>
							<div>
								{isLoading ? (
									<div className="flex flex-col gap-2">
										{Array.from({ length: 3 }).map((_, index) => (
											<div
												key={index}
												className="flex items-center justify-between gap-2 border-t border-b p-2"
											>
												<div className="h-4 w-full animate-pulse rounded bg-slate-200" />
											</div>
										))}
									</div>
								) : (
									data?.data?.map((suggest: TemplatesType) => (
										<div
											key={suggest?.id}
											onClick={() => handleSmsTemplateClick(suggest)}
											className="my-2 flex cursor-pointer items-start justify-between gap-2 border-t border-b p-2"
										>
											<p className="text-foreground text-sm">{suggest?.template_text}</p>
										</div>
									))
								)}
							</div>
						</div>

						<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
							<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
								<CredenzaClose asChild>
									<Button
										disabled={isPending}
										variant="outline"
										type="reset"
										className="w-full shadow-none hover:bg-background"
									>
										{t('Bekor qilish')}
									</Button>
								</CredenzaClose>
								<Button
									disabled={!isValid || !message?.trim()}
									className="w-full"
									loading={isPending}
									type="button"
									onClick={handleSubmit(onSubmit)}
								>
									{t('Saqlash')}
								</Button>
							</div>
						</CredenzaFooter>
					</form>
				</CredenzaContent>
			</Credenza>
		</Form>
	);
}
