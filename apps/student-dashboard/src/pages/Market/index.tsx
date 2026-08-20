import {
	type PaginatedProductResponseDto,
	type ProductResponseDto,
	useProductControllerGetResource,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	DynamicBreadcrumbs,
	EmptyPlaceholder,
	Pagination,
	ProductCardSkeleton,
	ScrollArea,
	Wrapper,
} from '@esm-front/shared-ui';
import { ShoppingBasketIcon } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { routePaths } from '../../routes/route-paths';
import { useStudentStore } from '../../store/student-store';
import { MarketHeader } from './_components/market-header';
import { ProductsSection } from './_components/products-section';
import { ProductsRightSidebar } from './_components/right-sidebar';

export default function MarketPage() {
	const { page, take } = usePagination();
	const { t } = useTranslation();
	const { studentData } = useStudentStore();

	const {
		mutateAsync: fetchProducts,
		data,
		isPending,
	} = useProductControllerGetResource<PaginatedProductResponseDto>();
	const products = data as unknown as PaginatedProductResponseDto;

	useEffect(() => {
		if (studentData?.active_branch_id) {
			fetchProducts({
				data: {
					branch_ids: [studentData?.active_branch_id as string],
				},
			});
		}
	}, [fetchProducts, studentData?.active_branch_id, page, take]);

	// Show empty placeholder only after a fetch has completed (data exists but empty).
	const hasFetched = data !== undefined;
	const isEmpty = hasFetched && products?.data?.length === 0;

	if (isEmpty) {
		return (
			<Wrapper className="m-4 p-6">
				<EmptyPlaceholder>
					<EmptyPlaceholder.Icon icon={<ShoppingBasketIcon />} />
					<EmptyPlaceholder.Title>
						{t('Mahsulotlar mavjud emas')}
					</EmptyPlaceholder.Title>
					<EmptyPlaceholder.Description>
						{t('Ushbu filialdagi mahsulotlar mavjud emas')}
					</EmptyPlaceholder.Description>
				</EmptyPlaceholder>
			</Wrapper>
		);
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[{ title: t('Mahsulotlar'), link: routePaths.market }]}
				/>
			</div>
			<Wrapper className="p-4 shadow-xl md:p-6">
				<div className="flex flex-col-reverse gap-4 md:flex-row md:gap-6">
					<div className="min-w-0 flex-1">
						<MarketHeader />

						{isPending || !hasFetched ? (
							<div className="grid grid-cols-1 gap-6 min-[500px]:grid-cols-2 lg:grid-cols-3">
								<ProductCardSkeleton className="w-full" />
								<ProductCardSkeleton className="w-full" />
								<ProductCardSkeleton className="w-full" />
							</div>
						) : (
							<>
								<ScrollArea className="w-full">
									<ProductsSection products={products?.data as ProductResponseDto[]} />
								</ScrollArea>
								<div className="mt-4">
									<Pagination
										dataPerPage={['5', '10', '25', '50']}
										total={products?.meta?.total}
									/>
								</div>
							</>
						)}
					</div>

					<ProductsRightSidebar />
				</div>
			</Wrapper>
		</>
	);
}
