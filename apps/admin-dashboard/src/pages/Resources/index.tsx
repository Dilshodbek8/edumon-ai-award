import { useResourcesControllerFindAll } from '@esm-front/shared';
import { ResourceProvider, usePagination } from '@esm-front/shared/hooks';
import { parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	DynamicBreadcrumbs,
	EmptyPlaceholder,
	Form,
	Pagination,
	useFormConfirmationHandler,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { TResources } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookTypeIcon, Package2 } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../store/useUserDataStore';
import { ResourceCardSkeleton } from '@esm-front/shared-ui';
import ResourcesForm from './components/resources-form';
import { ResourcesGrid } from './components/resources-grid';
import { ResourcesHeader } from './components/resources-header';
import { type ResourcesFormSchema, resourcesFormSchema } from './schema';

const creatorTypeParser = parseAsStringLiteral([
	'ADMINISTRATION',
	'CLIENT',
] as const).withDefault('ADMINISTRATION');

function AdminResourcesList() {
	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { t } = useTranslation();

	const { page, take } = usePagination();

	const [, setId] = useQueryState('id', parseAsString);
	const [creatorType, setCreatorType] = useQueryState(
		'creator_type',
		creatorTypeParser,
	);
	const [subjectId, setSubjectId] = useQueryState('subject_id', parseAsString);
	const abortControllerRef = useRef<AbortController | null>(null);

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const { userData } = useUserStore();

	const queryOptions = useMemo(
		() => ({
			page,
			take,
			creator_type: creatorType || undefined,
			search: deferredQuery,
			subject_id: subjectId || undefined,
		}),
		[page, take, creatorType, deferredQuery, subjectId],
	);

	const { data: resources, isLoading } = useResourcesControllerFindAll<
		APIResponse<TResources>
	>(queryOptions, {
		query: {
			queryKey: ['resources', queryOptions],
		},
	});

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		return () => {
			controller.abort();
		};
	}, [deferredQuery, page, take]);

	const form = useForm<ResourcesFormSchema>({
		resolver: zodResolver(resourcesFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			is_downloadable: false,
			is_open_for_all: false,
			branch_ids: [userData?.active_branch_id as string],
			logo_id: undefined,
			author: '',
			file_id: undefined,
			name: '',
			make_ai_readable: false,
			subject_id: undefined,
		},
	});

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setActions({ ...actions, isOpen: modalState });
			if (!modalState) setId(null);
			reset();
		},
	});

	return (
		<Form {...form}>
			<Wrapper>
				<ResourcesHeader
					setSearchTerm={setSearchTerm}
					setActions={setActions}
					searchTerm={searchTerm}
					total={resources?.meta?.total || 0}
					creatorType={creatorType || 'ADMINISTRATION'}
					onCreatorTypeChange={(value) =>
						setCreatorType(value as 'ADMINISTRATION' | 'CLIENT')
					}
					subjectId={subjectId}
					onSubjectChange={setSubjectId}
				/>

				<Credenza open={actions.isOpen} onOpenChange={handleStateChange}>
					<CredenzaContent className="w-full max-w-full overflow-visible px-0 pb-0 md:max-w-xl">
						<CredenzaHeader className="flex flex-col px-4">
							<Button
								className="h-12 w-12 rounded-full border"
								size="icon"
								variant="secondary"
							>
								<Package2 />
							</Button>
							<CredenzaTitle>{t("O'quv materiallari")}</CredenzaTitle>
							<CredenzaDescription>
								{t("Bu yerdan o'quv materiallarni qo'shingiz va o'zgarishingiz mumkin")}
							</CredenzaDescription>
						</CredenzaHeader>
						<ResourcesForm setActions={setActions} />
					</CredenzaContent>
				</Credenza>

		{isLoading ? (
					<div className="my-3 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
						{Array.from({ length: 8 }).map((_, i) => (
							<ResourceCardSkeleton key={i} previewHeight="h-52" />
						))}
					</div>
				) : !resources?.data.length ? (
					<EmptyPlaceholder className="my-3">
						<EmptyPlaceholder.Icon icon={<BookTypeIcon />} />
						<EmptyPlaceholder.Title>
							{t("O'quv materiallari topilmadi")}
						</EmptyPlaceholder.Title>
						<EmptyPlaceholder.Description>
							{t(
								"Siz hali hech qanday o'quv material qo'shmagansiz yoki qidiruv natijasiga mos material topilmadi",
							)}
						</EmptyPlaceholder.Description>
					</EmptyPlaceholder>
				) : (
					<ResourcesGrid setActions={setActions} resources={resources.data} />
				)}

				<Pagination total={resources?.meta?.total || 0} />
			</Wrapper>
		</Form>
	);
}

export default function ResourcesPage() {
	const { t } = useTranslation();
	const { userData } = useUserStore();

	return (
		<ResourceProvider
			creatorType="ADMINISTRATION"
			userData={userData!}
		>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: '/resources',
							title: t("O'quv materiallari"),
						},
					]}
				/>
			</div>
			<AdminResourcesList />
		</ResourceProvider>
	);
}
