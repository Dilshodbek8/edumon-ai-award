import {
	ClientFeedbackType,
	type CreateClientFeedbackDto,
	type UpdateClientFeedbackDto,
	handleApiError,
	useClientFeedbackControllerCreate,
	useClientFeedbackControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { queryClient } from '../../../main';
import { feedbackFormSchema, type FeedbackFormSchemaType } from '../schema';
import { FeedbackTypePicker } from './feedback-type-picker';

interface Props {
	mode: 'create' | 'edit';
	initial?: Partial<FeedbackFormSchemaType> & { id?: string };
	onCancel?: () => void;
	onTypeChange?: (next: ClientFeedbackType) => void;
}

export function FeedbackForm({ mode, initial, onCancel, onTypeChange }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { userData } = useUserStore();

	const form = useForm<FeedbackFormSchemaType>({
		resolver: zodResolver(feedbackFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			type: initial?.type ?? ClientFeedbackType.BUG_REPORT,
			title: initial?.title ?? '',
			description: initial?.description ?? '',
			attachment_urls: initial?.attachment_urls ?? [],
		},
	});

	useEffect(() => {
		if (initial) {
			form.reset({
				type: initial.type ?? ClientFeedbackType.BUG_REPORT,
				title: initial.title ?? '',
				description: initial.description ?? '',
				attachment_urls: initial.attachment_urls ?? [],
			});
		}
	}, [initial, form]);

	const createMutation = useClientFeedbackControllerCreate();
	const updateMutation = useClientFeedbackControllerUpdate();

	const isSubmitting = createMutation.isPending || updateMutation.isPending;

	const goBack = () => {
		if (onCancel) onCancel();
		else navigate('/client-feedback');
	};

	const onSubmit = (values: FeedbackFormSchemaType) => {
		const basePayload: CreateClientFeedbackDto = {
			type: values.type,
			title: values.title,
			description: values.description,
			attachment_urls: values.attachment_urls ?? [],
			worker_id: userData?.worker_id ?? '',
			phone_number: userData?.phone_number,
		};

		if (mode === 'create') {
			createMutation.mutate(
				{ data: basePayload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['client-feedback'] });
						toast.success(t('Murojaat yuborildi'));
						navigate('/client-feedback');
					},
					onError: (err) => handleApiError(err),
				},
			);
			return;
		}

		if (!initial?.id) return;
		const patch: UpdateClientFeedbackDto = basePayload;
		updateMutation.mutate(
			{
				id: initial.id,
				data: patch,
				params: { worker_id: userData?.worker_id ?? '' },
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ['client-feedback'] });
					toast.success(t('Murojaat yangilandi'));
					navigate('/client-feedback');
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex w-full flex-col gap-6 rounded-2xl border bg-card/40 p-5 md:p-6"
			>
				<FormField
					control={form.control}
					name="type"
					render={({ field }) => (
						<FormItem className="w-full">
							<div className="mb-2 flex items-baseline justify-between">
								<FormLabel isRequired htmlFor="type" className="text-sm">
									{t('Murojaat turi')}
								</FormLabel>
								<span className="text-xs text-muted-foreground">
									{t('Aniqlik tezroq javob olishingizga yordam beradi')}
								</span>
							</div>
							<FormControl>
								<FeedbackTypePicker
									value={field.value}
									onChange={(v) => {
										field.onChange(v);
										onTypeChange?.(v);
									}}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormInput
					control={form.control}
					name="title"
					label={t('Sarlavha')}
					isRequired
					placeholder={t('Qisqacha sarlavha kiriting')}
				/>

				<FormField
					control={form.control}
					name="description"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel isRequired htmlFor="description">
								{t('Tavsif')}
							</FormLabel>
							<FormControl>
								<MinimalTiptapEditor
									value={field.value}
									onChange={(v) => field.onChange(typeof v === 'string' ? v : '')}
									editorContentClassName="min-h-[200px] p-3"
									placeholder={t('Iltimos, batafsil yozib bering...')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<div className="flex flex-col-reverse items-stretch justify-end gap-2 border-t pt-5 sm:flex-row sm:items-center">
					<Button
						type="button"
						variant="outline"
						onClick={goBack}
						className="sm:w-auto"
					>
						{t('Bekor qilish')}
					</Button>
					<Button type="submit" loading={isSubmitting} className="sm:w-auto">
						{mode === 'create' ? t('Yuborish') : t('Saqlash')}
						<ArrowRight className="h-4 w-4" />
					</Button>
				</div>
			</form>
		</Form>
	);
}
