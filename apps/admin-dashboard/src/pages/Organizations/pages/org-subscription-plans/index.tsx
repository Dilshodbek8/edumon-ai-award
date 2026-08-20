import { useSubscriptionControllerFindSubscriptionByOrgIdForAdmin } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	EmptyPlaceholder,
	Form,
	Skeleton,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { OrgSubscriptionType } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { PodcastIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { OrgSubscriptionsEditForm } from './_components/org-subscriptions-edit-form';
import { OrgSubscriptionsForm } from './_components/org-subscriptions-form';
import { OrgSubscriptionsHeader } from './_components/org-subscriptions-header';
import { OrgSubscriptionSummary } from './_components/org-subscription-summary';
import { OrgSubscriptionUsage } from './_components/org-subscription-usage';
import {
	type OrgSubscriptionEditSchema,
	type OrgSubscriptionPlansFormSchema,
	orgSubscriptionEditSchema,
	orgSubscriptionPlansFormSchema,
} from './_schema';

export default function OrgSubscriptionPlans() {
	const { id } = useParams<{ id: string }>();

	const [open, setOpen] = useState<boolean>(false);
	const [editOpen, setEditOpen] = useState<boolean>(false);
	const [editingSubscription, setEditingSubscription] =
		useState<OrgSubscriptionType | null>(null);

	const { t } = useTranslation();
	const { data, isLoading, error } =
		useSubscriptionControllerFindSubscriptionByOrgIdForAdmin<OrgSubscriptionType | null>(
			id!,
			{
				query: {
					enabled: !!id,
					queryKey: ['/subscription/organization'],
				},
			},
		);

	const form = useForm<OrgSubscriptionPlansFormSchema>({
		resolver: zodResolver(orgSubscriptionPlansFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			plan: {
				plan_id: undefined,
				plan_price_id: undefined,
			},
		},
	});

	const editForm = useForm<OrgSubscriptionEditSchema>({
		resolver: zodResolver(orgSubscriptionEditSchema(t)),
		mode: 'onChange',
	});

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: form.formState.isDirty,
		onConfirm: ({ modalState }) => {
			setOpen(modalState);
			form.reset();
		},
	});

	const { handleStateChange: handleEditStateChange } =
		useFormConfirmationHandler({
			isDirty: editForm.formState.isDirty,
			onConfirm: ({ modalState }) => {
				setEditOpen(modalState);
				editForm.reset();
			},
		});

	function handleEdit(subscription: OrgSubscriptionType) {
		setEditingSubscription(subscription);
		editForm.reset({
			status: subscription.status as OrgSubscriptionEditSchema['status'],
			end_date: subscription.end_date
				? new Date(subscription.end_date)
				: undefined,
		});
		setEditOpen(true);
	}

	return (
		<>
			<Form {...form}>
				{error ? (
					<EmptyPlaceholder className="shadow-none border-none">
						<EmptyPlaceholder.Icon icon={<PodcastIcon />} />
						<EmptyPlaceholder.Title>{t('Xatolik yuz berdi')}</EmptyPlaceholder.Title>
						<EmptyPlaceholder.Description>
							{t('Obuna maʼlumotlarini yuklab boʻlmadi')}
						</EmptyPlaceholder.Description>
					</EmptyPlaceholder>
				) : !isLoading && !data ? (
					<EmptyPlaceholder className="shadow-none border-none">
						<EmptyPlaceholder.Icon icon={<PodcastIcon />} />
						<EmptyPlaceholder.Title>
							{t('Tashkilotda obuna rejalari faol emas')}
						</EmptyPlaceholder.Title>
						<EmptyPlaceholder.Description>
							{t('Ushbu tashkilotda yangi tashkiliy rejani yaratish bilan boshlang')}
						</EmptyPlaceholder.Description>
						<Button onClick={() => setOpen(true)}>{t('Yaratish')}</Button>
					</EmptyPlaceholder>
				) : (
					<>
						<OrgSubscriptionsHeader setOpen={setOpen} />
						{isLoading ? (
							<section className="mt-4 rounded-xl border">
								<div className="space-y-2.5 p-4">
									<Skeleton className="h-6 w-52" />
									<Skeleton className="h-4 w-36" />
								</div>
								<div className="space-y-2.5 border-t px-4 py-3.5">
									<div className="flex justify-between">
										<Skeleton className="h-8 w-24" />
										<Skeleton className="h-8 w-20" />
										<Skeleton className="h-8 w-24" />
									</div>
									<Skeleton className="h-1.5 w-full rounded-full" />
								</div>
							</section>
						) : (
							data && (
								<>
									<OrgSubscriptionSummary subscription={data} onEdit={handleEdit} />
									<OrgSubscriptionUsage subscription={data} />
								</>
							)
						)}
					</>
				)}

				<Credenza open={open} onOpenChange={handleStateChange}>
					<CredenzaContent className="px-0 pb-0">
						<CredenzaHeader className="space-y-2 px-4">
							<Button
								className="h-12 w-12 rounded-full"
								variant="secondary"
								size="icon"
							>
								<PodcastIcon size={ACTIONS_ICON_SIZE * 1.2} />
							</Button>
							<CredenzaTitle className="font-medium md:text-xl text-lg">
								{t('Obuna yarish')}
							</CredenzaTitle>
							<CredenzaDescription className="text-muted-foreground text-sm">
								{t('Tashkilot uchun tarif obuna joriy qilish')}
							</CredenzaDescription>
						</CredenzaHeader>
						<OrgSubscriptionsForm setOpen={setOpen} />
					</CredenzaContent>
				</Credenza>
			</Form>

			<Form {...editForm}>
				<Credenza open={editOpen} onOpenChange={handleEditStateChange}>
					<CredenzaContent className="px-0 pb-0">
						<CredenzaHeader className="space-y-2 px-4">
							<Button
								className="h-12 w-12 rounded-full"
								variant="secondary"
								size="icon"
							>
								<PodcastIcon size={ACTIONS_ICON_SIZE * 1.2} />
							</Button>
							<CredenzaTitle className="font-medium md:text-xl text-lg">
								{t('Obunani tahrirlash')}
							</CredenzaTitle>
							<CredenzaDescription className="text-muted-foreground text-sm">
								{t('Holat va tugash sanasini o‘zgartirish')}
							</CredenzaDescription>
						</CredenzaHeader>
						{editingSubscription && (
							<OrgSubscriptionsEditForm
								setOpen={setEditOpen}
								subscription={editingSubscription}
							/>
						)}
					</CredenzaContent>
				</Credenza>
			</Form>
		</>
	);
}
