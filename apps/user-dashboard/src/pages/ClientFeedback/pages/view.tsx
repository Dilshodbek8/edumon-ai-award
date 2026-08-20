import {
	ClientFeedbackStatus,
	ClientFeedbackType,
	useClientFeedbackControllerFindOne,
} from '@esm-front/shared';
import type { ClientFeedbackEntity } from '@esm-front/shared/types';
import {
	Badge,
	Button,
	cn,
	DynamicBreadcrumbs,
	Loader,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import {
	ArrowLeft,
	Bug,
	Calendar,
	CheckCircle2,
	Lightbulb,
	MessageCircle,
	Pencil,
	ShieldAlert,
	Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { StatusBadge } from '../_components/status-badge';

const TYPE_META: Record<
	ClientFeedbackType,
	{ label: string; icon: typeof Bug; className: string }
> = {
	[ClientFeedbackType.BUG_REPORT]: {
		label: 'Xatolik',
		icon: Bug,
		className:
			'border-rose-400/40 bg-rose-500/10 text-rose-600 dark:text-rose-300',
	},
	[ClientFeedbackType.FEATURE_REQUEST]: {
		label: 'Yangi imkoniyat',
		icon: Lightbulb,
		className:
			'border-amber-400/40 bg-amber-500/10 text-amber-600 dark:text-amber-300',
	},
	[ClientFeedbackType.COMPLAINT]: {
		label: 'Shikoyat',
		icon: ShieldAlert,
		className:
			'border-orange-400/40 bg-orange-500/10 text-orange-600 dark:text-orange-300',
	},
	[ClientFeedbackType.GENERAL_FEEDBACK]: {
		label: 'Umumiy fikr',
		icon: MessageCircle,
		className: 'border-sky-400/40 bg-sky-500/10 text-sky-600 dark:text-sky-300',
	},
};

export default function ClientFeedbackViewPage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();
	const { userData } = useUserStore();

	const { data, isLoading } =
		useClientFeedbackControllerFindOne<ClientFeedbackEntity>(
			id!,
			{ worker_id: userData?.worker_id ?? '' },
			{
				query: {
					enabled: !!id && !!userData?.worker_id,
					queryKey: ['client-feedback', 'one', id, userData?.worker_id],
				},
			},
		);

	if (isLoading || !data) {
		return (
			<div className="flex flex-col">
				<div className="p-4">
					<DynamicBreadcrumbs
						items={[
							{
								title: t('Fikr-mulohaza va bug hisobotlari'),
								link: '/client-feedback',
							},
							{
								title: t('Murojaat tafsilotlari'),
								link: window.location.pathname,
							},
						]}
					/>
				</div>
				<div className="flex h-64 items-center justify-center">
					<Loader />
				</div>
			</div>
		);
	}

	const meta = TYPE_META[data.type];
	const TypeIcon = meta.icon;
	const canEdit =
		data.status === ClientFeedbackStatus.NEW && !data.admin_response;
	const hasAdminReply = !!data.admin_response?.trim();

	return (
		<div className="relative flex flex-col">
			{/* atmospheric blobs (same vocabulary as create/edit pages) */}
			<div
				aria-hidden
				className="pointer-events-none absolute -top-32 left-1/3 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
			/>
			<div
				aria-hidden
				className="pointer-events-none absolute top-40 -right-20 h-60 w-60 rounded-full bg-sky-400/10 blur-3xl"
			/>

			<div className="relative p-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Fikr-mulohaza va bug hisobotlari'),
							link: '/client-feedback',
						},
						{
							title: data.title,
							link: window.location.pathname,
						},
					]}
				/>
			</div>

			<div className="relative mx-4 mb-6 flex flex-col gap-4">
				{/* top bar with back + actions */}
				<div className="flex flex-wrap items-center justify-between gap-3">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => navigate('/client-feedback')}
						className="gap-1.5"
					>
						<ArrowLeft className="h-4 w-4" />
						{t('Orqaga')}
					</Button>

					{canEdit && (
						<Button
							type="button"
							variant="outline"
							onClick={() => navigate(`/client-feedback/${data.id}/edit`)}
							className="gap-1.5"
						>
							<Pencil className="h-4 w-4" />
							{t('Tahrirlash')}
						</Button>
					)}
				</div>

				{/* hero card — title + chips */}
				<header className="relative overflow-hidden rounded-2xl border bg-card/40 p-5 md:p-6">
					<div
						aria-hidden
						className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-primary/5 blur-3xl"
					/>
					<div className="relative flex flex-col gap-3">
						<div className="flex flex-wrap items-center gap-2">
							<Badge
								variant="outline"
								className={cn(
									'inline-flex items-center gap-1 font-medium',
									meta.className,
								)}
							>
								<TypeIcon className="h-3 w-3" />
								{t(meta.label)}
							</Badge>
							<StatusBadge status={data.status} />
							<span className="inline-flex items-center gap-1 rounded-full border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
								<Calendar className="h-3 w-3" />
								{new Date(data.created_at).toLocaleString()}
							</span>
						</div>
						<h1 className="text-2xl font-semibold leading-tight md:text-3xl">
							{data.title}
						</h1>
						{!canEdit && (
							<p className="text-xs text-muted-foreground">
								{t('Murojaat ko`rib chiqilgani uchun u tahrirlanmaydi.')}
							</p>
						)}
					</div>
				</header>

				{/* main column — question on top, admin reply directly below */}
				<div className="flex flex-col gap-5">
					{/* user description */}
					<section className="rounded-2xl border bg-card/40 p-5 md:p-6">
						<div className="mb-3 flex items-center gap-2">
							<span className="grid h-7 w-7 place-items-center rounded-full bg-primary/10 text-primary">
								<MessageCircle className="h-4 w-4" />
							</span>
							<h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
								{t('Sizning tavsifingiz')}
							</h2>
						</div>
						<MinimalTiptapEditor
							readOnly
							hideToolbar
							className="border-none p-0 shadow-none outline-none min-h-fit"
							value={data.description}
						/>

						{data.attachment_urls?.length > 0 && (
							<div className="mt-5 border-t pt-4">
								<h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
									{t('Ilovalar')} · {data.attachment_urls.length}
								</h3>
								<div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
									{data.attachment_urls.map((url) => (
										<a
											key={url}
											href={url}
											target="_blank"
											rel="noreferrer"
											className="group relative aspect-square overflow-hidden rounded-lg border bg-background"
										>
											<img
												src={url}
												alt=""
												className="h-full w-full object-cover transition-transform group-hover:scale-105"
											/>
										</a>
									))}
								</div>
							</div>
						)}
					</section>

					{/* admin response — given equal room on lg+, since it can be long */}
					{hasAdminReply ? (
						<section className="rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/5 p-5 md:p-6">
							<div className="mb-3 flex items-center gap-2">
								<span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
									<Sparkles className="h-4 w-4" />
								</span>
								<h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
									{t('Administrator javobi')}
								</h2>
							</div>
							<MinimalTiptapEditor
								readOnly
								hideToolbar
								className="border-none bg-transparent p-0 shadow-none outline-none min-h-fit"
								value={data.admin_response!}
							/>
						</section>
					) : (
						/* friendly placeholder so the page never looks empty */
						<aside className="flex flex-col items-start gap-3 rounded-2xl border border-dashed bg-background/40 p-5 text-sm text-muted-foreground md:p-6">
							<span className="grid h-9 w-9 place-items-center rounded-full bg-muted text-muted-foreground">
								<CheckCircle2 className="h-4 w-4" />
							</span>
							<div>
								<p className="font-medium text-foreground">
									{t('Hozircha javob yo`q')}
								</p>
								<p className="mt-1 text-xs">
									{t(
										'Murojaatingiz qabul qilindi. Administratorimiz tez orada ko`rib chiqadi.',
									)}
								</p>
							</div>
						</aside>
					)}
				</div>
			</div>
		</div>
	);
}
