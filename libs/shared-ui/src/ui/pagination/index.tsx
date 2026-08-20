import { usePagination } from '@esm-front/shared/hooks';
import { ChevronsLeft, ChevronsRight, MoreHorizontal } from 'lucide-react';
import { parseAsString, useQueryStates } from 'nuqs';
import type React from 'react';
import { useCallback, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '../select';

interface PaginationProps {
	readonly total: number | undefined;
	readonly dataPerPage?: string[];
	readonly isRowsAdjustable?: boolean;
}

const DEFAULT_DATA_PER_PAGE = ['10', '25', '50'];

export const Pagination: React.FC<PaginationProps> = ({
	total = 10,
	dataPerPage = DEFAULT_DATA_PER_PAGE,
	isRowsAdjustable = true,
}) => {
	const { page: currentPage, setPage, setRowsPerPage, take } = usePagination();
	const [, setPaginationParams] = useQueryStates({
		page: parseAsString,
		take: parseAsString,
	});

	const totalPages = Math.ceil((total || 0) / Number(take));

	const goToPage = useCallback(
		(page: number) => {
			const targetPage = Math.max(0, Math.min(page, totalPages - 1));
			setPage(targetPage.toString());
		},
		[setPage, totalPages],
	);

	const paginate = (direction: 'prev' | 'next') => {
		const currentPageNumber = Number(currentPage);
		const newPage = currentPageNumber + (direction === 'prev' ? -1 : 1);
		goToPage(newPage);
	};

	const rowsPerPageOptions = dataPerPage?.map((count) => ({
		label: count,
		value: count,
	}));

	useEffect(() => {
		setPaginationParams({
			page: currentPage,
			take: take,
		});
	}, [take, currentPage, setPaginationParams]);

	const renderPageButtons = () =>
		Array.from({ length: totalPages }, (_, index) => index).map((page) => {
			const currentPageNumber = Number(currentPage);
			const isCurrentPage = page === currentPageNumber;

			const shouldRenderButton =
				page === 0 ||
				page === totalPages - 1 ||
				Math.abs(page - currentPageNumber) <= 2;

			if (shouldRenderButton) {
				return (
					<li key={`btn-${page}`}>
						<Button
							className={cn(
								'h-9 w-9 rounded-full font-medium transition-all',
								isCurrentPage
									? 'bg-primary text-primary-foreground hover:bg-primary/90'
									: 'bg-background text-foreground',
							)}
							variant={isCurrentPage ? 'default' : 'outline'}
							size="icon"
							onClick={() => goToPage(page)}
						>
							{page + 1}
						</Button>
					</li>
				);
			}

			if (Math.abs(page - currentPageNumber) === 3) {
				return (
					<li key={`dots-${page}`} className="mx-1 flex items-center justify-center">
						<MoreHorizontal className="h-5 w-5 text-muted-foreground" />
					</li>
				);
			}

			return null;
		});

	if (total <= 10) return null;

	return (
		<div className="flex flex-col items-center justify-between gap-4 sm:flex-row py-2">
			{isRowsAdjustable && (
				<div className="flex items-center gap-2">
					<div className="w-24">
						<Select
							value={`${take}`}
							onValueChange={(value) => setRowsPerPage(value)}
						>
							<SelectTrigger className="h-10 rounded-md">
								<SelectValue defaultValue={take} />
							</SelectTrigger>
							<SelectContent>
								{rowsPerPageOptions?.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</div>
			)}

			{totalPages > 1 && (
				<nav aria-label="pagination" className="flex justify-center">
					<ul className="flex items-center gap-1 sm:gap-2">
						<li>
							<Button
								onClick={() => paginate('prev')}
								variant="outline"
								size="icon"
								disabled={Number(currentPage) === 0}
								className="h-9 w-9 rounded-full"
								aria-label="Previous page"
							>
								<ChevronsLeft className="h-5 w-5" />
							</Button>
						</li>

						{renderPageButtons()}

						<li>
							<Button
								onClick={() => paginate('next')}
								disabled={Number(currentPage) === totalPages - 1}
								variant="outline"
								size="icon"
								className="h-9 w-9 rounded-full"
								aria-label="Next page"
							>
								<ChevronsRight className="h-5 w-5" />
							</Button>
						</li>
					</ul>
				</nav>
			)}
		</div>
	);
};
