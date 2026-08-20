import {
	Button,
	Skeleton,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import {
	ArrowLeft,
	BarChart3,
	Gamepad2,
	Layers,
	Settings,
	Users,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../../../../store/useUserDataStore';
import { GameHeader } from './components/game-header';
import { TeacherControls } from './components/teacher-controls';
import { useGameData } from './hooks/use-game-data';
import { useGameWebSocket } from './hooks/use-game-websocket';
import { AnalyticsTab } from './tabs/analytics-tab';
import { CardsTab } from './tabs/cards-tab';
import { OverviewTab } from './tabs/overview-tab';
import { ParticipantsTab } from './tabs/participants-tab';
import { SettingsTab } from './tabs/settings-tab';

export const GameSinglePage: FC = () => {
	const { gameId } = useParams<{ gameId: string }>();
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { userData } = useUserStore();
	const [tab, setTab] = useQueryState('tab', parseAsString);

	const activeTab = tab || 'overview';

	const handleTabChange = (value: string) => {
		setTab(value);
	};

	const { data: gameData, isLoading, refetch } = useGameData(gameId!);

	const handleBack = () => {
		const groupId = gameData?.game?.group_id;
		if (groupId) {
			navigate(`/groups/${groupId}?activeContent=liveGames`);
		} else {
			navigate(-1);
		}
	};

	const gameSocket = useGameWebSocket(gameId!, userData?.worker_id || '', {
		onGameDetails: () => {
			refetch();
		},
		onError: (data) => {
			toast.error(data.message);
		},
	});

	if (isLoading) {
		return (
			<div className="flex h-full flex-col">
				<div className="border-b bg-gradient-to-r from-primary/[0.03] via-transparent to-primary/[0.03] px-5 py-3.5">
					<Skeleton className="mb-3 h-4 w-28" />
					<div className="flex items-center justify-between gap-4">
						<div className="flex items-center gap-3">
							<Skeleton className="h-10 w-10 rounded-xl" />
							<div className="space-y-2">
								<Skeleton className="h-5 w-52" />
								<Skeleton className="h-3 w-36" />
							</div>
						</div>
						<Skeleton className="h-14 w-32 rounded-xl" />
					</div>
				</div>
				<div className="px-5 pt-3">
					<Skeleton className="h-11 w-96 rounded-2xl" />
				</div>
				<div className="p-5 space-y-4">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
						<Skeleton className="h-72 rounded-2xl" />
						<Skeleton className="h-72 rounded-2xl" />
					</div>
				</div>
			</div>
		);
	}

	if (!gameData || !gameData.game) {
		return (
			<div className="flex h-screen flex-col items-center justify-center gap-4">
				<div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
					<Gamepad2 className="h-7 w-7 text-muted-foreground" />
				</div>
				<div className="text-center">
					<p className="font-medium text-foreground">{t("O'yin topilmadi")}</p>
					<p className="text-sm text-muted-foreground mt-1">
						{t("Bu o'yin mavjud emas yoki o'chirilgan")}
					</p>
				</div>
				<Button onClick={handleBack} variant="outline" size="sm">
					<ArrowLeft className="mr-2 h-4 w-4" />
					{t('Orqaga')}
				</Button>
			</div>
		);
	}

	return (
		<div className="flex min-h-[calc(100vh-57px)] flex-col">
			{/* Header */}
			<div className="relative border-b bg-gradient-to-r from-primary/[0.03] via-transparent to-primary/[0.03] px-5 py-3.5">
				<button
					type="button"
					onClick={handleBack}
					className="group flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-3"
				>
					<ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
					{t("O'yinlarga qaytish")}
				</button>
				<GameHeader game={gameData.game} />
			</div>

			{/* Tabs */}
			<Tabs
				value={activeTab}
				onValueChange={handleTabChange}
				className="flex flex-1 flex-col"
			>
				<div className="px-5 pt-3 pb-1">
					<TabsList className="w-full md:w-auto">
						<TabsTrigger value="overview" className="gap-1.5 text-xs">
							<Gamepad2 className="h-3.5 w-3.5" />
							{t('Umumiy')}
						</TabsTrigger>
						<TabsTrigger value="participants" className="gap-1.5 text-xs">
							<Users className="h-3.5 w-3.5" />
							{t('Ishtirokchilar')}
							<span className="ml-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-primary leading-none">
								{gameData.participants?.length || 0}
							</span>
						</TabsTrigger>
						<TabsTrigger value="cards" className="gap-1.5 text-xs">
							<Layers className="h-3.5 w-3.5" />
							{t('Kartochkalar')}
						</TabsTrigger>
						<TabsTrigger
							value="analytics"
							disabled={gameData.game.status === 'WAITING'}
							className="gap-1.5 text-xs"
						>
							<BarChart3 className="h-3.5 w-3.5" />
							{t('Analitika')}
						</TabsTrigger>
						<TabsTrigger value="settings" className="gap-1.5 text-xs">
							<Settings className="h-3.5 w-3.5" />
							{t('Sozlamalar')}
						</TabsTrigger>
					</TabsList>
				</div>

				<div className="flex-1 p-5">
					<TabsContent value="overview" className="mt-0">
						<OverviewTab game={gameData.game} participants={gameData.participants} />
					</TabsContent>

					<TabsContent value="participants" className="mt-0">
						<ParticipantsTab
							game={gameData.game}
							participants={gameData.participants}
						/>
					</TabsContent>

					<TabsContent value="cards" className="mt-0">
						<CardsTab game={gameData.game} />
					</TabsContent>

					<TabsContent value="analytics" className="mt-0">
						<AnalyticsTab gameId={gameId!} game={gameData.game} />
					</TabsContent>

					<TabsContent value="settings" className="mt-0">
						<SettingsTab game={gameData.game} />
					</TabsContent>
				</div>
			</Tabs>

			{/* Teacher Controls - sticky to bottom */}
			<TeacherControls
				game={gameData.game}
				onRefresh={refetch}
				gameSocket={gameSocket}
			/>
		</div>
	);
};

export default GameSinglePage;
