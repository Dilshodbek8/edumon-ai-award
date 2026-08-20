import {
	type AdminUpdateClientFeedbackDto,
	ClientFeedbackPriority,
	ClientFeedbackStatus,
	handleApiError,
	useClientFeedbackControllerAdminUpdate,
} from '@esm-front/shared';
import type { ClientFeedbackEntity } from '@esm-front/shared/types';
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { z } from 'zod';
import { queryClient } from '../../../main';
import { PriorityPicker } from './priority-picker';
import { StatusPicker } from './status-picker';

const updateSchema = z.object({
	status: z.nativeEnum(ClientFeedbackStatus),
	priority: z.nativeEnum(ClientFeedbackPriority),
	admin_response: z.string().optional(),
});

type UpdateValues = z.infer<typeof updateSchema>;

/** Tiptap returns "<p></p>" for an empty editor. Treat such markup
 *  (plus whitespace-only HTML) as "no reply". */
function isEmptyTiptap(html?: string | null): boolean {
	if (!html) return true;
	const stripped = html
		.replace(/<br\s*\/?>(?=)/gi, '')
		.replace(/<\/?p>/gi, '')
		.replace(/&nbsp;/gi, '')
		.replace(/\s+/g, '');
	return stripped.length === 0;
}

export function StatusUpdateForm({
	ticket,
}: {
	ticket: ClientFeedbackEntity;
}) {
	const { t } = useTranslation();

	const form = useForm<UpdateValues>({
		resolver: zodResolver(updateSchema),
		defaultValues: {
			status: ticket.status,
			priority: ticket.priority,
			admin_response: ticket.admin_response ?? '',
		},
	});

	useEffect(() => {
		form.reset({
			status: ticket.status,
			priority: ticket.priority,
			admin_response: ticket.admin_response ?? '',
		});
	}, [ticket, form]);

	const mutation = useClientFeedbackControllerAdminUpdate();

	const onSubmit = (values: UpdateValues) => {
		const dto: AdminUpdateClientFeedbackDto = {
			status: values.status,
			priority: values.priority,
			admin_response: isEmptyTiptap(values.admin_response)
				? undefined
				: values.admin_response,
		};
		mutation.mutate(
			{ id: ticket.id, data: dto },
			{
				onSuccess: () => {
					// Broaden so the user-side `/client-feedback` queries
					// (different key shape) also refetch.
					queryClient.invalidateQueries({
						queryKey: ['client-feedback'],
					});
					toast.success(t('Murojaat holati yangilandi'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border bg-card/40 p-5"
			>
				<div
					aria-hidden
					className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
				>
					<div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
				</div>

				<div className="relative">
					<h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
						{t('Holatini yangilash')}
					</h3>
					<p className="mt-0.5 text-xs text-muted-foreground/80">
						{t('Foydalanuvchi ushbu o`zgarishlarni darhol ko`radi')}
					</p>
				</div>

				<FormField
					control={form.control}
					name="status"
					render={({ field }) => (
						<FormItem className="relative">
							<FormLabel className="text-xs uppercase tracking-wider text-muted-foreground">
								{t('Holati')}
							</FormLabel>
							<FormControl>
								<StatusPicker
									value={field.value}
									onChange={(v) => field.onChange(v)}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="priority"
					render={({ field }) => (
						<FormItem className="relative">
							<FormLabel className="text-xs uppercase tracking-wider text-muted-foreground">
								{t('Muhimligi')}
							</FormLabel>
							<FormControl>
								<PriorityPicker
									value={field.value}
									onChange={(v) => field.onChange(v)}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="admin_response"
					render={({ field }) => (
						<FormItem className="relative">
							<FormLabel className="text-xs uppercase tracking-wider text-muted-foreground">
								{t('Javob')}
							</FormLabel>
							<FormControl>
								<MinimalTiptapEditor
									value={field.value}
									onChange={(v) =>
										field.onChange(typeof v === 'string' ? v : '')
									}
									editorContentClassName="min-h-[120px] p-3"
									placeholder={t('Iltimos, batafsil yozib bering...')}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<div className="relative flex justify-end border-t pt-4">
					<Button type="submit" loading={mutation.isPending}>
						<Send className="h-4 w-4" />
						<span className="ml-1.5">{t('Saqlash')}</span>
					</Button>
				</div>
			</form>
		</Form>
	);
}
