import {
	CreateVocabularyLiveGameDtoGameMode,
	GameListItemDtoStatus,
	handleApiError,
	useVocabularyLiveGameControllerDeleteGame,
	type GameListItemDto,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	type DataTableAction,
	DataTableActions,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { ExtendedColumnDef } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { format } from 'date-fns';
import { Copy, Edit, Eye, Trash2, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

interface Props {
	readonly setActions: SetPageActions;
}

export function GameColumns({ setActions }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const deleteMutation = useVocabularyLiveGameControllerDeleteGame();

	const handleDelete = (id: string) => {
		deleteMutation.mutate(
			{ gameId: id },
			{
				onSuccess: () => {
					toast.success(t("O'yin muvaffaqiyatli o'chirildi"));
					queryClient.invalidateQueries({
						queryKey: ['vocabulary-live-games'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const handleCopyPin = (pin: string) => {
		navigator.clipboard.writeText(pin);
		toast.success(t('PIN kod nusxalandi'));
	};

	const getStatusBadge = (status: string) => {
		const statusMap: Record<
			GameListItemDtoStatus,
			{
				variant: 'secondary' | 'default' | 'outline' | 'destructive';
				label: string;
			}
		> = {
			[GameListItemDtoStatus.WAITING]: {
				variant: 'secondary' as const,
				label: t('Kutilmoqda'),
			},
			[GameListItemDtoStatus.ACTIVE]: {
				variant: 'default' as const,
				label: t('Faol'),
			},
			[GameListItemDtoStatus.PAUSED]: {
				variant: 'outline' as const,
				label: t('Pauza'),
			},
			[GameListItemDtoStatus.ENDED]: {
				variant: 'destructive' as const,
				label: t('Tugadi'),
			},
		};
		return (
			statusMap[status as GameListItemDtoStatus] ||
			statusMap[GameListItemDtoStatus.WAITING]
		);
	};

	const getGameModeName = (mode: string) => {
		const modeMap: Record<CreateVocabularyLiveGameDtoGameMode, string> = {
			[CreateVocabularyLiveGameDtoGameMode.SHOWDOWN]: t('Showdown'),
			[CreateVocabularyLiveGameDtoGameMode.STREAK_FEVER]: t(
				"Streak Fever (so'z yozish + kombo)",
			),
			[CreateVocabularyLiveGameDtoGameMode.RELAY]: t('Jamoa musobaqa'),
			[CreateVocabularyLiveGameDtoGameMode.JEOPARDY]: t('Jeopardy'),
			[CreateVocabularyLiveGameDtoGameMode.HOT_POTATO]: t('Issiq kartoshka'),
			[CreateVocabularyLiveGameDtoGameMode.BINGO]: t('Bingo'),
		};
		return modeMap[mode as CreateVocabularyLiveGameDtoGameMode] || mode;
	};

	const columns: ExtendedColumnDef<GameListItemDto, string>[] = [
		{
			accessorKey: 'game_mode',
			header: t("O'yin turi"),
			cellId: '0',
			cell: ({ row }) => (
				<span className="font-medium">
					{getGameModeName(row.original.game_mode)}
				</span>
			),
		},
		{
			accessorKey: 'pin',
			header: t('PIN'),
			cellId: '1',
			cell: ({ row }) => (
				<div className="flex items-center gap-2">
					<code className="rounded bg-muted px-2 py-1 font-mono text-lg font-bold">
						{row.original.pin}
					</code>
					<Button
						variant="ghost"
						size="icon"
						className="h-8 w-8"
						onClick={() => handleCopyPin(row.original.pin)}
					>
						<Copy className="h-4 w-4" />
					</Button>
				</div>
			),
		},
		{
			accessorKey: 'status',
			header: t('Holat'),
			cellId: '2',
			cell: ({ row }) => {
				const status = getStatusBadge(row.original.status);
				return <Badge variant={status.variant}>{status.label}</Badge>;
			},
		},
		{
			accessorKey: 'total_participants',
			header: t('Ishtirokchilar'),
			cellId: '3',
			cell: ({ row }) => (
				<div className="flex items-center gap-1">
					<Users className="h-4 w-4 text-muted-foreground" />
					<span>
						{row.original.total_participants} / {row.original.max_players}
					</span>
				</div>
			),
		},
		{
			accessorKey: 'total_cards',
			header: t('Kartochkalar'),
			cellId: '4',
			cell: ({ row }) => (
				<span className="font-medium">{row.original.total_cards}</span>
			),
		},
		{
			accessorKey: 'created_at',
			header: t('Yaratilgan sana'),
			cellId: '5',
			cell: ({ row }) => (
				<span className="text-sm text-muted-foreground">
					{format(new Date(row.original.created_at), 'dd.MM.yyyy HH:mm')}
				</span>
			),
		},
		{
			id: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			cellId: '6',
			fixed: 'right',
			cell: ({ row }) => {
				const game = row.original;
				const canEdit = game.status === GameListItemDtoStatus.WAITING;
				const canDelete =
					game.status === GameListItemDtoStatus.WAITING ||
					game.status === GameListItemDtoStatus.ENDED;

				const inlineActions: DataTableAction<GameListItemDto>[] = [
					{
						icon: Eye,
						label: t("Ko'rish"),
						onClick: (g) => navigate(`/games/${g.id}`),
					},
					...(canEdit
						? [
								{
									icon: Edit,
									label: t('Tahrirlash'),
									onClick: (g: GameListItemDto) =>
										setActions({ isOpen: true, type: 'update', id: g.id }),
								},
							]
						: []),
					...(canDelete
						? [
								{
									icon: Trash2,
									label: t("O'chirish"),
									variant: 'destructive' as const,
									onClick: (g: GameListItemDto) => handleDelete(g.id),
								},
							]
						: []),
				];

				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return { columns };
}
