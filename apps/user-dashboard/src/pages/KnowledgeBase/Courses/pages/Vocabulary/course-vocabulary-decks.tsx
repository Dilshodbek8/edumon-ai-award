import {
	useDeckControllerGetDecksTree,
	type DeckResponseDto,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import type { APIResponse } from '@esm-front/shared/types';
import {
	DeckDrawer,
	DeckHeader,
	DeckTreeTable,
	Form,
	Pagination,
	Wrapper,
} from '@esm-front/shared-ui';
import {
	deckFormSchema,
	type DeckFormSchemaType,
} from '@esm-front/shared/schema';
import { removeFalseFields } from '@esm-front/shared/utils';
import { useVocabularyContext } from '@esm-front/shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

const creatorTypeParser = parseAsStringLiteral([
	'ADMINISTRATION',
	'CLIENT',
] as const).withDefault('CLIENT');

interface CourseVocabularyDecksProps {
	courseId: string;
	subjectId?: string;
}

export default function CourseVocabularyDecks({
	courseId,
	subjectId,
}: CourseVocabularyDecksProps) {
	const { userData } = useVocabularyContext();
	const [open, setOpen] = useState(false);
	const { take, page } = usePagination();

	const abortControllerRef = useRef<AbortController | null>(null);

	const { t } = useTranslation();

	const form = useForm<DeckFormSchemaType>({
		resolver: zodResolver(deckFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name: '',
			description: '',
			course_id: courseId,
			branches: userData?.active_branch_id ? [userData.active_branch_id] : [],
			subject_id: undefined,
			parent_deck_id: undefined,
		},
	});

	const [searchTerm, setSearchTerm] = useQueryState(
		'search',
		parseAsString.withDefault(''),
	);
	const [creatorType, setCreatorType] = useQueryState(
		'creator_type',
		creatorTypeParser,
	);

	const deferredQuery = useDeferredValue(searchTerm);

	const queryOptions = useMemo(
		() => ({
			org_id: userData?.active_org_id as string,
			branch_id: userData?.active_branch_id || undefined,
			search: deferredQuery || undefined,
			creator_type: creatorType || undefined,
			subject_id: subjectId || undefined,
			page: String(page),
			take: String(take),
		}),
		[
			userData?.active_org_id,
			userData?.active_branch_id,
			deferredQuery,
			creatorType,
			subjectId,
			page,
			take,
		],
	);

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		return () => {
			controller.abort();
		};
	}, [deferredQuery, page, take, creatorType]);

	const { data: treeResponse, isLoading: deckLoadingState } =
		useDeckControllerGetDecksTree<APIResponse<DeckResponseDto>>(queryOptions, {
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: ['/api/vocabulary-deck/tree', removeFalseFields(queryOptions)],
			},
		});

	const treeData = treeResponse?.data;
	const total = treeResponse?.meta?.total ?? 0;

	return (
		<Form {...form}>
			<Wrapper>
				<DeckHeader
					setOpen={setOpen}
					total={total}
					setSearchTerm={setSearchTerm}
					creatorType={creatorType}
					setCreatorType={setCreatorType}
				/>
				<DeckTreeTable
					setOpen={setOpen}
					isLoading={deckLoadingState}
					data={treeData}
				/>
				<Pagination total={total} />
				<DeckDrawer open={open} setOpen={setOpen} />
			</Wrapper>
		</Form>
	);
}
