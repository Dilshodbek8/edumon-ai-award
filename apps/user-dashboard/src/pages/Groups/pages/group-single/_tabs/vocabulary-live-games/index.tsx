import {
	CreateVocabularyLiveGameDtoCardSource,
	CreateVocabularyLiveGameDtoGameMode,
	useVocabularyLiveGameControllerGetGamesByGroupId,
	type GameListItemDto,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { Form, useFormConfirmationHandler } from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAsString, useQueryState } from 'nuqs';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import GameDrawer from './_components/game-drawer';
import { GameTable } from './_components/game-table/game-table';
import { GameHeader } from './_components/header';
import { liveGameFormSchema, type LiveGameFormSchemaType } from './schema';

const VocabularyLiveGamesSection = () => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const { id } = useParams<{ id: string }>();

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { page, take } = usePagination();

	const form = useForm<LiveGameFormSchemaType>({
		resolver: zodResolver(liveGameFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			game_mode: CreateVocabularyLiveGameDtoGameMode.SHOWDOWN,
			card_source: CreateVocabularyLiveGameDtoCardSource.HOMEWORK,
			time_limit_seconds: 20,
			team_mode: false,
			max_players: 50,
			allow_late_join: false,
			show_answers: true,
			randomize_cards: true,
			enable_powerups: false,
			coins_for_winner: 100,
			coins_for_second: 50,
			coins_for_third: 30,
			coins_for_participation: 10,
		},
	});

	const queryOptions = {
		group_id: id!,
		page,
		take,
	};

	const { data, isLoading } = useVocabularyLiveGameControllerGetGamesByGroupId<{
		data: GameListItemDto[];
		meta: { total: number };
	}>(
		id!,
		{
			page,
			take,
		},
		{
			query: {
				enabled: !!id,
				queryKey: ['vocabulary-live-games', queryOptions],
			},
		},
	);

	const total = data?.meta?.total || 0;

	const { isDirty } = form.formState;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			form.reset();
			setActions({ isOpen: modalState, type: 'create' });
		},
	});

	return (
		<Form {...form}>
			<GameHeader setActions={setActions} total={total!} />
			<GameTable
				setActions={setActions}
				data={data?.data || []}
				isLoading={isLoading}
			/>
			<GameDrawer
				isOpen={actions?.isOpen}
				actions={actions}
				setActions={setActions}
				handleStateChange={handleStateChange}
			/>
		</Form>
	);
};

export default VocabularyLiveGamesSection;
