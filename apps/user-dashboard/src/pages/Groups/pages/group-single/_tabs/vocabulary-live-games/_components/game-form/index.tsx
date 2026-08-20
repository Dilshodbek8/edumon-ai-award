import {
	CreateVocabularyLiveGameDtoAnswerDirection,
	CreateVocabularyLiveGameDtoCardSource,
	CreateVocabularyLiveGameDtoGameMode,
	handleApiError,
	useDeckControllerGetResource,
	useStudentHomeworkControllerGetVocabularyHomeworks,
	useVocabularyLiveGameControllerCreateGame,
	useVocabularyLiveGameControllerGetGameDetails,
	useVocabularyLiveGameControllerUpdateGame,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	ReactSelect,
	Slider,
	Switch,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { VocabularyDeckSelector } from '@user-dashboard/components/vocabulary';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { format } from 'date-fns';
import { type FC, memo, useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { LiveGameFormSchemaType } from '../../schema';

interface Props {
	readonly close: (actions: PageActionsProps) => void;
	readonly actions: PageActionsProps;
}

export const GameForm: FC<Props> = memo(({ close, actions }) => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { id: groupId } = useParams<{ id: string }>();
	const isEdit = actions.type === 'update';
	const gameId = actions.id;

	const {
		handleSubmit,
		control,
		reset,
		formState: { isDirty, isValid, errors },
	} = useFormContext<LiveGameFormSchemaType>();

	// Fetch game data when editing
	const { data: gameDetails } = useVocabularyLiveGameControllerGetGameDetails(
		gameId!,
		{
			query: {
				enabled: isEdit && !!gameId,
			},
		},
	);
	const gameData = gameDetails?.game;
	const { card_source, team_mode, game_mode } = useWatch<LiveGameFormSchemaType>(
		{
			control,
		},
	);

	// Fetch vocabulary homeworks for the group
	const { data: homeworksData, isLoading: isHomeworksLoading } =
		useStudentHomeworkControllerGetVocabularyHomeworks(
			{
				group_id: groupId,
				teacher_id: userData?.worker_id,
			},
			{
				query: {
					enabled:
						!!groupId &&
						!!userData?.worker_id &&
						card_source === CreateVocabularyLiveGameDtoCardSource.HOMEWORK,
				},
			},
		);

	// Fetch decks for vocabulary cards
	const { data: decksData, isLoading: isDecksLoading } =
		useDeckControllerGetResource(
			{
				branch_id: userData?.active_branch_id,
				page: '0',
				take: '100',
			},
			{
				query: {
					enabled:
						!!userData?.active_branch_id &&
						card_source === CreateVocabularyLiveGameDtoCardSource.DECK,
				},
			},
		);

	const createMutation = useVocabularyLiveGameControllerCreateGame();
	const updateMutation = useVocabularyLiveGameControllerUpdateGame();

	// Populate form when editing
	useEffect(() => {
		if (isEdit && gameData) {
			const formData: any = {
				game_mode: gameData.game_mode,
				card_source: CreateVocabularyLiveGameDtoCardSource.CUSTOM,
				homework_id: undefined,
				deck_id: undefined,
				card_ids: undefined,
				selected_deck_ids: undefined,
				time_limit_seconds: gameData.time_limit_seconds,
				team_mode: Boolean(gameData.team_mode),
				team_count: gameData.team_count,
				max_players: gameData.max_players,
				allow_late_join: Boolean(gameData.allow_late_join),
				show_answers: Boolean(gameData.show_answers),
				randomize_cards: Boolean(gameData.randomize_cards),
				enable_powerups: Boolean(gameData.enable_powerups),
				coins_for_winner: gameData.coins_for_winner,
				coins_for_second: gameData.coins_for_second,
				coins_for_third: gameData.coins_for_third,
				coins_for_participation: gameData.coins_for_participation,
			};
			reset(formData, { keepDirty: false, keepErrors: false });
		}
	}, [isEdit, gameData, reset]);

	const gameModeOptions = [
		{
			value: CreateVocabularyLiveGameDtoGameMode.SHOWDOWN,
			label: t('Showdown (Kahoot uslubi)'),
		},
		{
			value: CreateVocabularyLiveGameDtoGameMode.STREAK_FEVER,
			label: t("Streak Fever (so'z yozish + kombo)"),
		},
		// RELAY hidden until RelayStrategy exists — the backend registry falls
		// back to ShowdownStrategy, so selecting it just plays Showdown.
		// {
		// 	value: CreateVocabularyLiveGameDtoGameMode.RELAY,
		// 	label: t('Jamoa musobaqa'),
		// },
		// {
		// 	value: CreateVocabularyLiveGameDtoGameMode.JEOPARDY,
		// 	label: t('Jeopardy'),
		// },
		// {
		// 	value: CreateVocabularyLiveGameDtoGameMode.HOT_POTATO,
		// 	label: t('Issiq kartoshka'),
		// },
		// {
		// 	value: CreateVocabularyLiveGameDtoGameMode.BINGO,
		// 	label: t('Bingo'),
		// },
	];

	const cardSourceOptions = [
		{
			value: CreateVocabularyLiveGameDtoCardSource.HOMEWORK,
			label: t('Uy vazifadan'),
		},
		{
			value: CreateVocabularyLiveGameDtoCardSource.DECK,
			label: t("Kartochka to'plamidan"),
		},
		{
			value: CreateVocabularyLiveGameDtoCardSource.CUSTOM,
			label: t('Maxsus tanlov'),
		},
	];

	const answerDirectionOptions = [
		{
			value: CreateVocabularyLiveGameDtoAnswerDirection.TYPE_SOURCE,
			label: t("Manba tili — manba so'zda javob"),
		},
		{
			value: CreateVocabularyLiveGameDtoAnswerDirection.TYPE_TARGET,
			label: t('Maqsad tili — tarjima tilida javob'),
		},
	];

	// Map homeworks to select options
	const homeworkOptions =
		homeworksData?.homeworks?.map((hw) => ({
			value: hw.homework_id,
			label: `${hw.theme_title} - ${format(new Date(hw.created_at), 'dd.MM.yyyy')}`,
		})) || [];

	// Map decks to select options
	const deckOptions =
		decksData?.data?.map((deck: any) => ({
			value: deck.id,
			label: deck.name || deck.description || deck.id,
		})) || [];

	const onSubmit = (data: LiveGameFormSchemaType) => {
		if (isEdit && gameId) {
			// Update existing game - only editable fields
			const updatePayload = {
				game_id: gameId,
				time_limit_seconds: data.time_limit_seconds,
				team_mode: data.team_mode,
				team_count: data.team_mode ? data.team_count : undefined,
				max_players: data.max_players,
				allow_late_join: data.allow_late_join,
				show_answers: data.show_answers,
				randomize_cards: data.randomize_cards,
				enable_powerups: data.enable_powerups,
				coins_for_winner: data.coins_for_winner,
				coins_for_second: data.coins_for_second,
				coins_for_third: data.coins_for_third,
				coins_for_participation: data.coins_for_participation,
			};

			updateMutation.mutate(
				{ gameId, data: updatePayload },
				{
					onSuccess: () => {
						toast.success(t("O'yin muvaffaqiyatli tahrirlandi"));
						queryClient.invalidateQueries({ queryKey: ['vocabulary-live-games'] });
						close({ isOpen: false, type: 'update' });
						reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			// Create new game
			const createPayload = {
				teacher_id: userData?.worker_id!,
				group_id: groupId!,
				game_mode: data.game_mode,
				answer_direction: data.answer_direction,
				card_source: data.card_source,
				homework_id:
					data.card_source === CreateVocabularyLiveGameDtoCardSource.HOMEWORK
						? data.homework_id
						: undefined,
				deck_id:
					data.card_source === CreateVocabularyLiveGameDtoCardSource.DECK
						? data.deck_id
						: undefined,
				card_ids:
					data.card_source === CreateVocabularyLiveGameDtoCardSource.CUSTOM
						? data.card_ids
						: undefined,
				time_limit_seconds: data.time_limit_seconds,
				team_mode: data.team_mode,
				team_count: data.team_mode ? data.team_count : undefined,
				max_players: data.max_players,
				allow_late_join: data.allow_late_join,
				show_answers: data.show_answers,
				randomize_cards: data.randomize_cards,
				enable_powerups: data.enable_powerups,
				coins_for_winner: data.coins_for_winner,
				coins_for_second: data.coins_for_second,
				coins_for_third: data.coins_for_third,
				coins_for_participation: data.coins_for_participation,
			};

			createMutation.mutate(
				{ data: createPayload },
				{
					onSuccess: (response) => {
						toast.success(
							t("O'yin muvaffaqiyatli yaratildi! PIN: {{pin}}", {
								pin: response.pin,
							}),
						);
						queryClient.invalidateQueries({ queryKey: ['vocabulary-live-games'] });
						close({ isOpen: false, type: 'create' });
						reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	};
	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex h-full max-h-[80vh] flex-col"
		>
			<div className="flex-1 overflow-y-auto px-4 py-3">
				<div className="flex flex-col gap-4">
					{/* Game Mode */}
					<FormField
						control={control}
						name="game_mode"
						render={({ field }) => (
							<FormItem>
								<FormLabel htmlFor="game_mode" isRequired>
									{t("O'yin turi")}
								</FormLabel>
								<FormControl>
									<ReactSelect
										inputId="game_mode"
										options={gameModeOptions}
										value={field.value}
										onChange={(value) => field.onChange(value as string)}
										placeholder={t("O'yin turini tanlang")}
										isDisabled={isEdit}
									/>
								</FormControl>
								<FormDescription>
									{isEdit
										? t("O'yin turini tahrirlash holatida o'zgartirib bo'lmaydi")
										: t(
												'Showdown - barcha talabalar bir vaqtda javob berishadi (Kahoot uslubi)',
											)}
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					{/* Answer Direction - Only for STREAK_FEVER and RELAY */}
					{(game_mode === CreateVocabularyLiveGameDtoGameMode.STREAK_FEVER ||
						game_mode === CreateVocabularyLiveGameDtoGameMode.RELAY) && (
						<FormField
							control={control}
							name="answer_direction"
							render={({ field }) => (
								<FormItem>
									<FormLabel htmlFor="answer_direction">
										{t("Javob yo'nalishi")}
									</FormLabel>
									<FormControl>
										<ReactSelect
											inputId="answer_direction"
											options={answerDirectionOptions}
											value={field.value}
											onChange={(value) => field.onChange(value as string)}
											placeholder={t("Javob yo'nalishini tanlang")}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					)}

					{/* Card Source - Hidden in edit mode */}
					{!isEdit && (
						<>
							<FormField
								control={control}
								name="card_source"
								render={({ field }) => (
									<FormItem>
										<FormLabel htmlFor="card_source" isRequired>
											{t('Kartochka manbasi')}
										</FormLabel>
										<FormControl>
											<ReactSelect
												inputId="card_source"
												options={cardSourceOptions}
												value={field.value}
												onChange={(value) => field.onChange(value as string)}
												placeholder={t('Kartochka manbasini tanlang')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							{/* Homework Selection (if card_source === HOMEWORK) */}
							{card_source === CreateVocabularyLiveGameDtoCardSource.HOMEWORK && (
								<FormField
									control={control}
									name="homework_id"
									render={({ field }) => (
										<FormItem>
											<FormLabel htmlFor="homework_id" isRequired>
												{t('Uy vazifani tanlang')}
											</FormLabel>
											<FormControl>
												<ReactSelect
													inputId="homework_id"
													options={homeworkOptions}
													value={field.value}
													onChange={(value) => field.onChange(value as string)}
													isLoading={isHomeworksLoading}
													placeholder={t("Lug'at kartochkalari bor uy vazifani tanlang")}
												/>
											</FormControl>
											<FormDescription>
												{t(
													"Faqat lug'at kartochkalari mavjud bo'lgan uy vazifalar ko'rsatiladi",
												)}
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							)}

							{/* Deck Selection (if card_source === DECK) */}
							{card_source === CreateVocabularyLiveGameDtoCardSource.DECK && (
								<FormField
									control={control}
									name="deck_id"
									render={({ field }) => (
										<FormItem>
											<FormLabel htmlFor="deck_id" isRequired>
												{t("Kartochka to'plamini tanlang")}
											</FormLabel>
											<FormControl>
												<ReactSelect
													inputId="deck_id"
													options={deckOptions}
													value={field.value}
													onChange={(value) => field.onChange(value as string)}
													isLoading={isDecksLoading}
													placeholder={t("Lug'at kartochkalari to'plamini tanlang")}
												/>
											</FormControl>
											<FormDescription>
												{t("Lug'at kartochkalari to'plami (deck) tanlang")}
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							)}

							{/* Custom Card Selection (if card_source === CUSTOM) */}
							{card_source === CreateVocabularyLiveGameDtoCardSource.CUSTOM && (
								<VocabularyDeckSelector
									cardIdsFieldName="card_ids"
									selectedDeckIdsFieldName="selected_deck_ids"
									isRequired={true}
								/>
							)}
						</>
					)}

					{/* Time Limit */}
					<FormField
						control={control}
						name="time_limit_seconds"
						render={({ field }) => (
							<FormItem>
								<FormLabel htmlFor="time_limit_seconds">
									{t('Har bir savol uchun vaqt: ')}
									<span className="font-bold">{field.value}s</span>
								</FormLabel>
								<FormControl>
									<Slider
										value={[field.value]}
										onValueChange={(value) => field.onChange(value[0])}
										min={10}
										max={60}
										step={5}
									/>
								</FormControl>
								<FormDescription>
									{t('10 dan 60 sekundgacha (default: 20s)')}
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>

					{/* Max Players */}
					<FormField
						control={control}
						name="max_players"
						render={({ field }) => (
							<FormItem className="space-y-1">
								<FormLabel htmlFor="max_players">
									{t('Maksimal ishtirokchilar soni')}
								</FormLabel>
								<FormControl>
									<Input
										{...field}
										id="max_players"
										type="number"
										min={1}
										max={100}
										onChange={(e) => field.onChange(parseInt(e.target.value))}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					{/* Team Mode - Only for RELAY, JEOPARDY */}
					{(game_mode === CreateVocabularyLiveGameDtoGameMode.RELAY ||
						game_mode === CreateVocabularyLiveGameDtoGameMode.JEOPARDY) && (
						<FormField
							control={control}
							name="team_mode"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
									<div className="space-y-0.5">
										<FormLabel>{t('Jamoa rejimi')}</FormLabel>
										<FormDescription>
											{t('Talabalarni jamoalarga ajrating')}
										</FormDescription>
									</div>
									<FormControl>
										<Switch checked={field.value} onCheckedChange={field.onChange} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					)}

					{/* Team Count (if team_mode enabled) */}
					{team_mode &&
						(game_mode === CreateVocabularyLiveGameDtoGameMode.RELAY ||
							game_mode === CreateVocabularyLiveGameDtoGameMode.JEOPARDY) && (
							<FormField
								control={control}
								name="team_count"
								render={({ field }) => (
									<FormItem className="space-y-1">
										<FormLabel htmlFor="team_count">{t('Jamolar soni')}</FormLabel>
										<FormControl>
											<Input
												{...field}
												id="team_count"
												type="number"
												min={2}
												max={5}
												onChange={(e) => field.onChange(parseInt(e.target.value))}
											/>
										</FormControl>
										<FormDescription>{t('2 dan 5 gacha jamoa')}</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}

					{/* Settings */}
					<div className="space-y-3">
						<h3 className="font-medium text-sm">{t('Sozlamalar')}</h3>

						<FormField
							control={control}
							name="show_answers"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
									<FormLabel>{t("To'g'ri javobni ko'rsatish")}</FormLabel>
									<FormControl>
										<Switch checked={field.value} onCheckedChange={field.onChange} />
									</FormControl>
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="randomize_cards"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
									<FormLabel>{t('Kartochkalarni aralashtirish')}</FormLabel>
									<FormControl>
										<Switch checked={field.value} onCheckedChange={field.onChange} />
									</FormControl>
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="allow_late_join"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
									<FormLabel>
										{t("O'yin boshlanganidan keyin qo'shilishga ruxsat")}
									</FormLabel>
									<FormControl>
										<Switch checked={field.value} onCheckedChange={field.onChange} />
									</FormControl>
								</FormItem>
							)}
						/>

						{/* Enable Powerups - Only for RELAY, HOT_POTATO */}
						{(game_mode === CreateVocabularyLiveGameDtoGameMode.RELAY ||
							game_mode === CreateVocabularyLiveGameDtoGameMode.HOT_POTATO) && (
							<FormField
								control={control}
								name="enable_powerups"
								render={({ field }) => (
									<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
										<FormLabel>{t('Quvvat-kuchlarni yoqish')}</FormLabel>
										<FormControl>
											<Switch checked={field.value} onCheckedChange={field.onChange} />
										</FormControl>
									</FormItem>
								)}
							/>
						)}
					</div>

					{/* Coin Rewards */}
					<div className="space-y-3">
						<h3 className="font-medium text-sm">{t('Tanga mukofotlari')}</h3>

						<FormField
							control={control}
							name="coins_for_winner"
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel htmlFor="coins_for_winner">
										{t("1-o'rin uchun tangalar")}
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											id="coins_for_winner"
											type="number"
											min={0}
											onChange={(e) => field.onChange(parseInt(e.target.value))}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="coins_for_second"
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel htmlFor="coins_for_second">
										{t("2-o'rin uchun tangalar")}
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											id="coins_for_second"
											type="number"
											min={0}
											onChange={(e) => field.onChange(parseInt(e.target.value))}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="coins_for_third"
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel htmlFor="coins_for_third">
										{t("3-o'rin uchun tangalar")}
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											id="coins_for_third"
											type="number"
											min={0}
											onChange={(e) => field.onChange(parseInt(e.target.value))}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="coins_for_participation"
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel htmlFor="coins_for_participation">
										{t('Ishtirok uchun tangalar')}
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											id="coins_for_participation"
											type="number"
											min={0}
											onChange={(e) => field.onChange(parseInt(e.target.value))}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
				</div>
			</div>

			<CredenzaFooter className="shrink-0 border-t bg-background">
				<div className="flex w-full justify-center gap-4 p-4 align-middle">
					<CredenzaClose asChild>
						<Button
							variant="outline"
							type="reset"
							className="w-full shadow-none hover:bg-background"
							onClick={() =>
								close({ isOpen: false, type: isEdit ? 'update' : 'create' })
							}
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						disabled={!isValid || !isDirty}
						loading={isEdit ? updateMutation?.isPending : createMutation?.isPending}
						className="w-full"
						type="submit"
					>
						{isEdit ? t("O'zgarishlarni saqlash") : t("O'yin yaratish")}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
});
