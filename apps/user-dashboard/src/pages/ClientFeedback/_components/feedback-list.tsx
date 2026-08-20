import {
	ClientFeedbackStatus,
	ClientFeedbackType,
	handleApiError,
	useClientFeedbackControllerRemove,
} from '@esm-front/shared';
import type { ClientFeedbackEntity } from '@esm-front/shared/types';
import {
	Badge,
	Button,
	DataTable,
	type ExtendedColumnDef,
	useConfirm,
} from '@esm-front/shared-ui';
import {
	Bug,
	Eye,
	Lightbulb,
	MessageCircle,
	MessageSquareWarning,
	Pencil,
	ShieldAlert,
	Trash2,
} from 'lucide-react';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import { StatusBadge } from './status-badge';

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

interface Props {
	data: ClientFeedbackEntity[];
	isLoading: boolean;
	onView: (id: string) => void;
	onEdit: (row: ClientFeedbackEntity) => void;
	onNew: () => void;
}

export function FeedbackList({
	data,
	isLoading,
	onView,
	onEdit,
	onNew,
}: Props) {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const confirm = useConfirm();
	const removeMutation = useClientFeedbackControllerRemove();

	const handleDelete = async (id: string) => {
		try {
			await confirm({
				title: t("Murojaatni o'chirmoqchimisiz?"),
				body: t("Bu amalni qaytarib bo'lmaydi"),
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
			});
		} catch {
			return; // user pressed Cancel — useConfirm rejects, swallow it
		}
		const workerId = userData?.worker_id;
		if (!workerId) return;
		removeMutation.mutate(
			{ id, params: { worker_id: workerId } },
			{
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ['client-feedback'] });
					toast.success(t("Murojaat o'chirildi"));
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const columns: ExtendedColumnDef<ClientFeedbackEntity, string>[] = [
		{
			accessorKey: 'title',
			header: t('Sarlavha'),
			cell: ({ row }) => (
				<button
					type="button"
					onClick={() => onView(row.original.id)}
					className="text-left font-medium hover:text-primary"
				>
					{row.original.title}
				</button>
			),
		},
		{
			accessorKey: 'type',
			header: t('Turi'),
			cell: ({ row }) => {
				const meta = TYPE_META[row.original.type];
				const Icon = meta.icon;
				return (
					<Badge
						variant="outline"
						className={`inline-flex items-center gap-1 font-medium ${meta.className}`}
					>
						<Icon className="h-3 w-3" />
						{t(meta.label)}
					</Badge>
				);
			},
		},
		{
			accessorKey: 'status',
			header: t('Holati'),
			cell: ({ row }) => <StatusBadge status={row.original.status} />,
		},
		{
			accessorKey: 'created_at',
			header: t('Yuborilgan'),
			cell: ({ row }) => (
				<span className="text-sm text-muted-foreground">
					{new Date(row.original.created_at).toLocaleDateString()}
				</span>
			),
		},
		{
			id: 'actions',
			header: '',
			cell: ({ row }) => {
				const locked =
					row.original.status !== ClientFeedbackStatus.NEW ||
					!!row.original.admin_response;
				return (
					<div className="flex justify-end gap-1.5">
						<Button
							type="button"
							variant="ghost"
							size="icon"
							onClick={() => onView(row.original.id)}
							aria-label={t("Ko'rish")}
						>
							<Eye className="h-4 w-4" />
						</Button>
						{!locked && (
							<>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									onClick={() => onEdit(row.original)}
									aria-label={t('Tahrirlash')}
								>
									<Pencil className="h-4 w-4" />
								</Button>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									className="text-destructive hover:bg-destructive/10 hover:text-destructive"
									onClick={() => handleDelete(row.original.id)}
									aria-label={t("O'chirish")}
								>
									<Trash2 className="h-4 w-4" />
								</Button>
							</>
						)}
					</div>
				);
			},
		},
	];

	return (
		<DataTable
			columns={columns}
			data={data}
			isLoading={isLoading}
			empty={{
				title: t('Hech qanday murojaat yo`q'),
				subtitle: t('Birinchi murojaatingizni yuboring'),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full bg-background shadow-none [&_svg:not([class*='size-'])]:size-5"
						onClick={onNew}
					>
						<MessageSquareWarning className="h-6 w-6" />
					</Button>
				),
			}}
		/>
	);
}
