import type { VocabularyLiveGameEntity } from '@esm-front/shared';
import { useVocabularyLiveGameControllerDeleteGame } from '@esm-front/shared';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
	Button,
} from '@esm-front/shared-ui';
import {
	CheckCircle2,
	Home,
	Loader2,
	Pause,
	Play,
	StopCircle,
	Trash2,
} from 'lucide-react';
import { type FC, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../../../../../store/useUserDataStore';

interface GameSocketControls {
	startGame: () => void;
	pauseGame: () => void;
	resumeGame: () => void;
	endGame: () => void;
}

interface Props {
	readonly game: VocabularyLiveGameEntity;
	readonly onRefresh: () => void;
	readonly gameSocket: GameSocketControls;
}

export const TeacherControls: FC<Props> = ({ game, onRefresh, gameSocket }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { userData } = useUserStore();
	const [isLoading, setIsLoading] = useState(false);
	const deleteGameMutation = useVocabularyLiveGameControllerDeleteGame();

	const handleStartGame = useCallback(() => {
		if (!userData?.worker_id) {
			toast.error(t("Foydalanuvchi ma'lumotlari topilmadi"));
			return;
		}

		setIsLoading(true);
		try {
			gameSocket.startGame();
			toast.success(t("O'yin boshlandi!"));
		} catch (error) {
			toast.error(t("O'yinni boshlashda xatolik"));
		} finally {
			setIsLoading(false);
		}
	}, [gameSocket, t, userData?.worker_id]);

	const handlePauseGame = useCallback(() => {
		if (!userData?.worker_id) {
			toast.error(t("Foydalanuvchi ma'lumotlari topilmadi"));
			return;
		}

		setIsLoading(true);
		try {
			gameSocket.pauseGame();
			toast.success(t("O'yin pauza qilindi"));
		} catch (error) {
			toast.error(t("Pauzaga o'tishda xatolik"));
		} finally {
			setIsLoading(false);
		}
	}, [gameSocket, t, userData?.worker_id]);

	const handleResumeGame = useCallback(() => {
		if (!userData?.worker_id) {
			toast.error(t("Foydalanuvchi ma'lumotlari topilmadi"));
			return;
		}

		setIsLoading(true);
		try {
			gameSocket.resumeGame();
			toast.success(t("O'yin davom ettirildi"));
		} catch (error) {
			toast.error(t('Davom ettirishda xatolik'));
		} finally {
			setIsLoading(false);
		}
	}, [gameSocket, t, userData?.worker_id]);

	const handleEndGame = useCallback(() => {
		if (!userData?.worker_id) {
			toast.error(t("Foydalanuvchi ma'lumotlari topilmadi"));
			return;
		}

		setIsLoading(true);
		try {
			gameSocket.endGame();
			toast.success(t("O'yin tugatildi"));
		} catch (error) {
			toast.error(t("O'yinni tugatishda xatolik"));
		} finally {
			setIsLoading(false);
		}
	}, [gameSocket, t, userData?.worker_id]);

	const handleDeleteGame = useCallback(async () => {
		if (!userData?.worker_id) {
			toast.error(t("Foydalanuvchi ma'lumotlari topilmadi"));
			return;
		}

		setIsLoading(true);
		try {
			await deleteGameMutation.mutateAsync({
				gameId: game.id,
			});
			toast.success(t("O'yin o'chirildi"));
			navigate(-1);
		} catch (error) {
			toast.error(t("O'yinni o'chirishda xatolik"));
		} finally {
			setIsLoading(false);
		}
	}, [deleteGameMutation, game.id, navigate, t, userData?.worker_id]);

	// Render controls based on game status
	const renderControls = () => {
		const status = game.status?.toString() || '';
		switch (status) {
			case 'WAITING':
				return (
					<>
						<div className="flex flex-1 flex-col gap-1">
							<Button
								onClick={handleStartGame}
								disabled={isLoading || (game.total_participants || 0) < 1}
								size="lg"
								className="w-full"
							>
								{isLoading ? (
									<Loader2 className="mr-2 h-5 w-5 animate-spin" />
								) : (
									<Play className="mr-2 h-5 w-5" />
								)}
								{t("O'yinni boshlash")}
							</Button>
							{(game.total_participants || 0) < 1 && (
								<p className="text-center text-muted-foreground text-xs">
									{t(
										"Boshlash uchun kamida bitta o'quvchi PIN orqali qo'shilishi kerak",
									)}
								</p>
							)}
						</div>

						<AlertDialog>
							<AlertDialogTrigger asChild>
								<Button variant="destructive" disabled={isLoading}>
									<Trash2 className="mr-2 h-4 w-4" />
									{t("O'chirish")}
								</Button>
							</AlertDialogTrigger>
							<AlertDialogContent>
								<AlertDialogHeader>
									<AlertDialogTitle>
										{t("O'yinni o'chirishni xohlaysizmi?")}
									</AlertDialogTitle>
									<AlertDialogDescription>
										{t(
											"Bu amalni bekor qilib bo'lmaydi! O'yin va unga tegishli barcha ma'lumotlar o'chiriladi.",
										)}
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter>
									<AlertDialogCancel>{t('Bekor qilish')}</AlertDialogCancel>
									<AlertDialogAction
										onClick={handleDeleteGame}
										className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
									>
										{t("O'chirish")}
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					</>
				);

			case 'ACTIVE':
				return (
					<>
						<div className="flex items-center gap-3 text-sm text-muted-foreground">
							<span className="flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 px-2.5 py-1 text-emerald-700 dark:text-emerald-400">
								<div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
								<span className="text-xs font-medium">
									{t('Jonli')}: {game.total_participants || 0}
								</span>
							</span>
							<span className="text-xs font-medium tabular-nums">
								{t('Savol')} {(game.current_card_index ?? 0) + 1}/
								{Array.isArray(game.card_ids) ? game.card_ids.length : 0}
							</span>
						</div>

						<div className="flex gap-2 flex-1 justify-end">
							<Button onClick={handlePauseGame} variant="outline" disabled={isLoading}>
								<Pause className="mr-2 h-4 w-4" />
								{t('Pauza')}
							</Button>

							<AlertDialog>
								<AlertDialogTrigger asChild>
									<Button variant="destructive" disabled={isLoading}>
										<StopCircle className="mr-2 h-4 w-4" />
										{t('Tugatish')}
									</Button>
								</AlertDialogTrigger>
								<AlertDialogContent>
									<AlertDialogHeader>
										<AlertDialogTitle>
											{t("O'yinni tugatishni xohlaysizmi?")}
										</AlertDialogTitle>
										<AlertDialogDescription>
											{t("O'yin tugatilgandan keyin davom ettirish imkonsiz bo'ladi.")}
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>{t('Bekor qilish')}</AlertDialogCancel>
										<AlertDialogAction
											onClick={handleEndGame}
											className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
										>
											{t('Tugatish')}
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>
						</div>
					</>
				);

			case 'PAUSED':
				return (
					<>
						<div className="flex items-center gap-3 text-sm text-muted-foreground">
							<span className="flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 px-2.5 py-1 text-amber-700 dark:text-amber-400">
								<Pause className="h-3 w-3" />
								<span className="text-xs font-medium">{t("O'yin pauza")}</span>
							</span>
							<span className="text-xs font-medium tabular-nums">
								{t('Savol')} {(game.current_card_index ?? 0) + 1}/
								{Array.isArray(game.card_ids) ? game.card_ids.length : 0}
							</span>
						</div>

						<div className="flex gap-2 flex-1 justify-end">
							<Button
								onClick={handleResumeGame}
								variant="default"
								disabled={isLoading}
							>
								<Play className="mr-2 h-4 w-4" />
								{t('Davom ettirish')}
							</Button>

							<AlertDialog>
								<AlertDialogTrigger asChild>
									<Button variant="destructive" disabled={isLoading}>
										<StopCircle className="mr-2 h-4 w-4" />
										{t('Tugatish')}
									</Button>
								</AlertDialogTrigger>
								<AlertDialogContent>
									<AlertDialogHeader>
										<AlertDialogTitle>
											{t("O'yinni tugatishni xohlaysizmi?")}
										</AlertDialogTitle>
										<AlertDialogDescription>
											{t("O'yin tugatilgandan keyin davom ettirish imkonsiz bo'ladi.")}
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>{t('Bekor qilish')}</AlertDialogCancel>
										<AlertDialogAction
											onClick={handleEndGame}
											className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
										>
											{t('Tugatish')}
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>
						</div>
					</>
				);

			case 'ENDED':
				return (
					<>
						<div className="flex items-center gap-3 text-sm text-muted-foreground">
							<span className="flex items-center gap-1.5 rounded-full bg-muted border border-border/60 px-2.5 py-1">
								<CheckCircle2 className="h-3 w-3" />
								<span className="text-xs font-medium">
									{t('Tugallangan')} · {game.total_participants || 0} {t('ishtirokchi')}
								</span>
							</span>
						</div>

						<div className="flex gap-2 flex-1 justify-end">
							<Button onClick={() => navigate(-1)} variant="default">
								<Home className="mr-2 h-4 w-4" />
								{t('Bosh sahifa')}
							</Button>
						</div>
					</>
				);

			default:
				return null;
		}
	};

	return (
		<div className="sticky bottom-0 z-10 border-t bg-background/95 backdrop-blur-sm px-5 py-3.5 shadow-[0_-4px_6px_-1px_rgb(0_0_0/0.05)]">
			<div className="flex items-center gap-4">{renderControls()}</div>
		</div>
	);
};
