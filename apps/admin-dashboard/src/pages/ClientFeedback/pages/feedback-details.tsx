import {
	ClientFeedbackType,
	useClientFeedbackControllerAdminFindOne,
} from '@esm-front/shared';
import type { ClientFeedbackEntity } from '@esm-front/shared/types';
import {
	Button,
	Loader,
	MinimalTiptapEditor,
	Wrapper,
} from '@esm-front/shared-ui';
import {
	ArrowLeft,
	Bug,
	Calendar,
	Lightbulb,
	MessageCircle,
	Phone,
	ShieldAlert,
	User,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { StatusBadge } from '../_components/status-badge';
import { StatusStepper } from '../_components/status-stepper';
import { StatusUpdateForm } from '../_components/status-update-form';

const TYPE_META: Record<
	ClientFeedbackType,
	{ label: string; icon: typeof Bug; className: string; tint: string }
> = {
	[ClientFeedbackType.BUG_REPORT]: {
		label: 'Xatolik (bug)',
		icon: Bug,
		className:
			'border-rose-400/40 bg-rose-500/10 text-rose-600 dark:text-rose-300',
		tint: 'bg-rose-500/10',
	},
	[ClientFeedbackType.FEATURE_REQUEST]: {
		label: "Yangi imkoniyat so'rovi",
		icon: Lightbulb,
		className:
			'border-amber-400/40 bg-amber-500/10 text-amber-600 dark:text-amber-300',
		tint: 'bg-amber-500/10',
	},
	[ClientFeedbackType.COMPLAINT]: {
		label: 'Shikoyat',
		icon: ShieldAlert,
		className:
			'border-orange-400/40 bg-orange-500/10 text-orange-600 dark:text-orange-300',
		tint: 'bg-orange-500/10',
	},
	[ClientFeedbackType.GENERAL_FEEDBACK]: {
		label: 'Umumiy fikr',
		icon: MessageCircle,
		className:
			'border-sky-400/40 bg-sky-500/10 text-sky-600 dark:text-sky-300',
		tint: 'bg-sky-500/10',
	},
};

function getInitials(name?: string | null) {
	if (!name) return '?';
	const parts = name.trim().split(/\s+/);
	const f = parts[0]?.[0] ?? '';
	const l = parts.length > 1 ? parts[parts.length - 1][0] : '';
	return (f + l).toUpperCase() || '?';
}

export default function ClientFeedbackDetailsPage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();

	const { data, isLoading } =
		useClientFeedbackControllerAdminFindOne<ClientFeedbackEntity>(id!, {
			query: {
				queryKey: ['client-feedback', 'admin', id],
				enabled: !!id,
			},
		});

	if (isLoading || !data) {
		return (
			<Wrapper>
				<div className="flex h-64 items-center justify-center">
					<Loader />
				</div>
			</Wrapper>
		);
	}

	const meta = TYPE_META[data.type];
	const TypeIcon = meta.icon;

	return (
		<Wrapper className="relative flex flex-col gap-5">
			{/* mesh blobs */}
			<div
				aria-hidden
				className="pointer-events-none absolute -top-20 left-10 -z-10 h-72 w-72 rounded-full bg-primary/5 blur-3xl"
			/>
			<div
				aria-hidden
				className="pointer-events-none absolute top-32 -right-20 -z-10 h-60 w-60 rounded-full bg-sky-400/5 blur-3xl"
			/>

			{/* top bar */}
			<div className="flex items-center gap-2">
				<Button
					type="button"
					variant="ghost"
					size="icon"
					onClick={() => navigate('/client-feedback')}
					aria-label={t('Orqaga')}
				>
					<ArrowLeft className="h-5 w-5" />
				</Button>
				<h1 className="text-sm uppercase tracking-wider text-muted-foreground">
					{t('Murojaat')} · #{data.id.slice(0, 8)}
				</h1>
			</div>

			<div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
				<main className="flex flex-col gap-5">
					{/* ticket hero */}
					<section className="relative overflow-hidden rounded-2xl border bg-card/40 p-5 md:p-6">
						<div
							aria-hidden
							className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
						>
							<div className={`absolute -top-12 -right-12 h-40 w-40 rounded-full blur-3xl ${meta.tint}`} />
						</div>

						<div className="relative flex flex-col gap-4">
							<div className="flex flex-wrap items-center gap-2">
								<span
									className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${meta.className}`}
								>
									<TypeIcon className="h-3 w-3" />
									{t(meta.label)}
								</span>
								<StatusBadge status={data.status} />
								<span className="inline-flex items-center gap-1 rounded-full border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
									<Calendar className="h-3 w-3" />
									{new Date(data.created_at).toLocaleString()}
								</span>
							</div>

							<h2 className="text-2xl font-semibold leading-tight md:text-3xl">
								{data.title}
							</h2>

							<StatusStepper current={data.status} />
						</div>
					</section>

					{/* submitter card */}
					<section className="rounded-2xl border bg-card/40 p-5">
						<h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
							{t('Yuboruvchi')}
						</h3>
						<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
							<div className="flex items-center gap-3">
								<span
									className="grid h-12 w-12 place-items-center rounded-full border-2 border-primary/30 bg-primary/10 text-base font-semibold text-primary"
									aria-hidden
								>
									{getInitials(data.submitter_name)}
								</span>
								<div className="flex flex-col">
									<span className="text-sm font-medium">
										{data.submitter_name ?? t('Noma`lum foydalanuvchi')}
									</span>
									<span className="text-xs text-muted-foreground">
										{data.org_name ?? '—'}
									</span>
								</div>
							</div>

							<div className="flex flex-1 flex-wrap gap-2 sm:justify-end">
								{data.submitter_phone ? (
									<a
										href={`tel:${data.submitter_phone}`}
										className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
									>
										<Phone className="h-3.5 w-3.5" />
										{data.submitter_phone}
									</a>
								) : (
									<span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs text-muted-foreground">
										<Phone className="h-3.5 w-3.5" />
										{t('Telefon mavjud emas')}
									</span>
								)}
								<span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs text-muted-foreground">
									<User className="h-3.5 w-3.5" />
									<span className="font-mono">
										{data.worker_id.slice(0, 8)}…
									</span>
								</span>
							</div>
						</div>
					</section>

					{/* description */}
					<section className="rounded-2xl border bg-card/40 p-5">
						<h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
							{t('Tavsif')}
						</h3>
						<MinimalTiptapEditor
							readOnly
							hideToolbar
							className="border-none p-0 shadow-none outline-none"
							value={data.description}
						/>
					</section>

					{/* attachments */}
					{data.attachment_urls?.length > 0 && (
						<section className="rounded-2xl border bg-card/40 p-5">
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
						</section>
					)}
				</main>

				<aside className="lg:sticky lg:top-4 lg:self-start">
					<StatusUpdateForm ticket={data} />
				</aside>
			</div>
		</Wrapper>
	);
}
