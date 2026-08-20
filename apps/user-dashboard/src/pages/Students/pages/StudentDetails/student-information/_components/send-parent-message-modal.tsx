/**
 * Admin → parent free-text message modal.
 *
 * Stop-gap: hits `/api/notification/send-to-parent` directly via
 * `customFetcherEsm` because Orval hasn't regenerated against the new
 * gateway route yet (mirrors the same pattern used in
 * `pages/Salary/components/pay-salary-modal.tsx`). When `yarn orval:generate`
 * runs against an up-to-date `/docs-json`, swap the inline mutation
 * for `useNotificationControllerSendToParent`.
 */
import { handleApiError } from '@esm-front/shared';
import { customFetcherEsm } from '@esm-front/shared/utils';
import {
	Button,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	Textarea,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { MessageSquare } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { z } from 'zod';

type SendToParentPayload = {
	parent_id: string;
	title: string;
	body: string;
};

function buildSchema(t: (k: string) => string) {
	return z.object({
		title: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, t('Minimal 2 ta belgi'))
			.max(120, t('Sarlavha juda uzun')),
		body: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, t('Minimal 2 ta belgi'))
			.max(2000, t('Xabar juda uzun')),
	});
}

type FormShape = z.infer<ReturnType<typeof buildSchema>>;

interface Props {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	parentId: string;
	parentName?: string;
	studentName?: string;
}

export function SendParentMessageModal({
	open,
	onOpenChange,
	parentId,
	parentName,
	studentName,
}: Props) {
	const { t } = useTranslation();

	const mutation = useMutation({
		mutationFn: (payload: SendToParentPayload) =>
			customFetcherEsm({
				url: '/api/notification/send-to-parent',
				method: 'POST',
				data: payload,
			}),
	});

	const form = useForm<FormShape>({
		resolver: zodResolver(buildSchema(t)),
		mode: 'onChange',
		defaultValues: {
			title: '',
			body: '',
		},
	});

	useEffect(() => {
		if (!open) {
			form.reset({ title: '', body: '' });
		}
	}, [open, form]);

	const onSubmit = (data: FormShape) => {
		mutation.mutate(
			{
				parent_id: parentId,
				title: data.title.trim(),
				body: data.body.trim(),
			},
			{
				onSuccess: () => {
					toast.success(t('Xabar yuborildi'));
					onOpenChange(false);
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const recipientLabel = [parentName, studentName && `· ${studentName}`]
		.filter(Boolean)
		.join(' ');

	return (
		<Credenza open={open} onOpenChange={onOpenChange}>
			<CredenzaContent className="px-0 pb-0">
				<CredenzaHeader className="px-4">
					<Button
						type="button"
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<MessageSquare className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-2 font-medium">
						{t('Ota-onaga xabar')}
					</CredenzaTitle>
					{recipientLabel && (
						<p className="text-sm text-muted-foreground">{recipientLabel}</p>
					)}
				</CredenzaHeader>
				<Form {...form}>
					<form
						onSubmit={(e) => {
							// The outer StudentForm wraps everything in its own <form>.
							// HTML disallows nested forms, so React's synthetic submit
							// event bubbles up through the component tree to the outer
							// form's onSubmit — which would fire the "student updated"
							// path. Stop the bubble; keep the inner submit local.
							e.stopPropagation();
							form.handleSubmit(onSubmit)(e);
						}}
						className="h-full overflow-y-auto flex-col justify-around"
					>
						<div className="flex h-full flex-col gap-3 px-4">
							<FormItem>
								<FormLabel isRequired>{t('Sarlavha')}</FormLabel>
								<FormInput
									control={form.control}
									name="title"
									placeholder={t('Sarlavhani kiriting')}
								/>
							</FormItem>
							<FormField
								name="body"
								control={form.control}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired>{t('Xabar matni')}</FormLabel>
										<FormControl>
											<Textarea
												{...field}
												rows={6}
												placeholder={t('Xabar matnini kiriting')}
												className="resize-none"
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
						<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
							<div className="flex w-full justify-center gap-4 p-4 align-middle">
								<CredenzaClose asChild>
									<Button
										variant="outline"
										type="button"
										disabled={mutation.isPending}
										className="w-full shadow-none hover:bg-background"
									>
										{t('Bekor qilish')}
									</Button>
								</CredenzaClose>
								<Button className="w-full" loading={mutation.isPending} type="submit">
									{t('Yuborish')}
								</Button>
							</div>
						</CredenzaFooter>
					</form>
				</Form>
			</CredenzaContent>
		</Credenza>
	);
}
