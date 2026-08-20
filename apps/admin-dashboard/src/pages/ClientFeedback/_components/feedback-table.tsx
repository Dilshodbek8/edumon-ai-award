import {
	type ClientFeedbackEntity,
	ClientFeedbackType,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import {
	Bug,
	Eye,
	Lightbulb,
	MessageCircle,
	MessageSquareWarning,
	ShieldAlert,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { StatusBadge } from './status-badge';

const TYPE_META: Record<
	ClientFeedbackType,
	{ label: string; icon: typeof Bug; className: string }
> = {
	[ClientFeedbackType.BUG_REPORT]: {
		label: 'Xatolik',
		icon: Bug,
		className: 'border-rose-400/40 bg-rose-500/10 text-rose-600 dark:text-rose-300',
	},
	[ClientFeedbackType.FEATURE_REQUEST]: {
		label: 'Yangi imkoniyat',
		icon: Lightbulb,
		className: 'border-amber-400/40 bg-amber-500/10 text-amber-600 dark:text-amber-300',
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
}

export function FeedbackTable({ data, isLoading, onView }: Props) {
	const { t } = useTranslation();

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
			accessorKey: 'submitter_name',
			header: t('Foydalanuvchi'),
			cell: ({ row }) => (
				<div className="flex flex-col">
					<span className="text-sm font-medium">
						{row.original.submitter_name ?? '—'}
					</span>
					{row.original.submitter_phone && (
						<a
							href={`tel:${row.original.submitter_phone}`}
							className="text-xs text-muted-foreground hover:text-primary"
						>
							{row.original.submitter_phone}
						</a>
					)}
				</div>
			),
		},
		{
			accessorKey: 'org_name',
			header: t('Tashkilot'),
			cell: ({ row }) => (
				<span className="text-sm">
					{row.original.org_name ?? '—'}
				</span>
			),
		},
		{
			accessorKey: 'created_at',
			header: t('Yuborilgan'),
			cell: ({ row }) =>
				new Date(row.original.created_at).toLocaleDateString(),
		},
		{
			id: 'actions',
			header: '',
			cell: ({ row }) => (
				<div className="flex justify-end">
					<Button
						type="button"
						variant="ghost"
						size="icon"
						onClick={() => onView(row.original.id)}
						aria-label={t("Ko'rish")}
					>
						<Eye className="h-4 w-4" />
					</Button>
				</div>
			),
		},
	];

	return (
		<DataTable
			columns={columns}
			data={data}
			isLoading={isLoading}
			empty={{
				title: t('Hech qanday murojaat yo`q'),
				subtitle: t("Hozircha hech kim murojaat yubormagan"),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full bg-background shadow-none [&_svg:not([class*='size-'])]:size-5"
					>
						<MessageSquareWarning className="h-6 w-6" />
					</Button>
				),
			}}
		/>
	);
}
