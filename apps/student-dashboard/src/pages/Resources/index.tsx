import {
	type PaginationMetaDto,
	type ResourceDetailResponseDto,
	type ResourcesControllerFindAllParams,
	useResourcesControllerFindAll,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	DynamicBreadcrumbs,
	EmptyPlaceholder,
	Pagination,
	SearchInputComponent,
	Wrapper,
} from '@esm-front/shared-ui';
import { removeFalseFields } from '@esm-front/shared/utils';
import { AxiosError } from 'axios';
import { Package2 } from 'lucide-react';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { routePaths } from '../../routes/route-paths';
import { useStudentStore } from '../../store/student-store';
import { ResourcesGrid } from './_components/resources-grid';
import ResourcesGridSkeleton from './_components/resources-loading-skeleton';

export default function Resources() {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);
	const abortControllerRef = useRef<AbortController | null>(null);

	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const { page, take } = usePagination();

	const queryOptions = {
		page,
		take,
		branch_id: studentData?.active_branch_id as string,
		is_open_for_all: true,
		search: deferredQuery,
	};

	const {
		data: resources,
		isLoading,
		error,
	} = useResourcesControllerFindAll<{
		data: ResourceDetailResponseDto[];
		meta: PaginationMetaDto;
	}>(
		removeFalseFields<ResourcesControllerFindAllParams>(
			queryOptions,
		) as ResourcesControllerFindAllParams,
		{
			query: {
				queryKey: ['resources', queryOptions],
				enabled: !!studentData?.active_branch_id,
			},
		},
	);

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		return () => {
			controller.abort();
		};
	}, [deferredQuery, page, take, abortControllerRef]);

	useEffect(() => {
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, []);

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Resurslar'),
							link: routePaths.market,
						},
					]}
				/>
			</div>
			<Wrapper className="shadow-xl p-4">
				<div className="mb-4">
					<div className="flex items-center gap-2">
						<SearchInputComponent
							className="max-w-xl py-5 text-base"
							value={searchTerm}
							defaultValue={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							placeholder={t('Resursni qidirish')}
						/>
					</div>
				</div>
				{isLoading && <ResourcesGridSkeleton />}
				{!resources?.data?.length && (
					<EmptyPlaceholder className="bg-background">
						<EmptyPlaceholder.Icon icon={<Package2 />} />
						<EmptyPlaceholder.Title className="text-lg">
							{t('Resurslar topilmadi')}
							<code className="font-medium text-primary block text-base">
								{searchTerm}
							</code>
						</EmptyPlaceholder.Title>
						<EmptyPlaceholder.Description className="flex gap-2 text-base">
							{t('Qidiruv amallarga mos resurs topilmadi')}
						</EmptyPlaceholder.Description>
					</EmptyPlaceholder>
				)}
				<ResourcesGrid resources={resources?.data || []} />
			</Wrapper>

			<Pagination
				dataPerPage={['5', '10', '25', '50']}
				total={resources?.meta?.total || 0}
			/>
		</>
	);
}
