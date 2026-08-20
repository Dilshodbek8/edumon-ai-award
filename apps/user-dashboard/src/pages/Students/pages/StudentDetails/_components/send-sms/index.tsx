import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageCircleIcon, MessageSquareText } from 'lucide-react';
import { useStudentStore } from '../../store/student-store';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { type StudentSendSMSSchemaType, smsSchema } from './schema';
import { SendSMSForm } from './send-sms-form';

export function SendSMS() {
	const { t } = useTranslation();
	const { student } = useStudentStore();

	const form = useForm<StudentSendSMSSchemaType>({
		resolver: zodResolver(smsSchema(t)),
		mode: 'onChange',
		defaultValues: {
			description: '',
			smsSendProvider: 'sms',
		},
	});

	const [isOpen, setIsOpen] = useState(false);

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setIsOpen(modalState);
			reset({
				description: undefined,
			});
		},
	});

	return (
		<Form {...form}>
			<Credenza open={isOpen} onOpenChange={(open) => handleStateChange(open)}>
				<Button
					onClick={() => setIsOpen(true)}
					variant="default"
					icon={<MessageSquareText className="size-5" />}
				>
					<span className="hidden lg:block">{t('Talabaga xabar yuborish')}</span>
				</Button>
				<CredenzaContent className="h-full max-w-full px-0 pb-0 sm:max-w-md">
					<CredenzaHeader className="px-4 pt-4 pb-3">
						<div className="flex items-start gap-3">
							<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
								<MessageCircleIcon className="h-5 w-5" />
							</div>
							<div className="min-w-0 flex-1">
								<CredenzaTitle className="font-semibold text-base leading-tight">
									{t('Talabaga xabar yuborish')}
								</CredenzaTitle>
								{student ? (
									<p className="mt-0.5 truncate text-muted-foreground text-xs">
										{`${student?.first_name ?? ''} ${student?.last_name ?? ''}`.trim()}
										{student?.phone_number ? ` · ${student.phone_number}` : ''}
									</p>
								) : (
									<p className="mt-0.5 text-muted-foreground text-xs">
										{t('Bir nechta kanal orqali yuborishingiz mumkin')}
									</p>
								)}
							</div>
						</div>
					</CredenzaHeader>
					<SendSMSForm setIsOpen={setIsOpen} />
				</CredenzaContent>
			</Credenza>
		</Form>
	);
}
