'use client';

import {
	Button,
	cn,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { ChevronsLeft, ChevronsRight, MoreHorizontal } from 'lucide-react';
import type React from 'react';
import { useCallback, useEffect } from 'react';
import { usePaginationNext } from '../../hooks/use-pagination-next';
import { useRouteQuery } from '../../hooks/use-query-hook-next';

interface PaginationProps {
	readonly total: number | undefined;
	readonly dataPerPage?: string[];
	readonly isRowsAdjustable?: boolean;
}

export const PaginationOnServerSide: React.FC<PaginationProps> = ({
	total = 10,
	dataPerPage = ['10', '25', '50'],
	isRowsAdjustable = true,
}) => {
	const {
		page: currentPage,
		setPage,
		setRowsPerPage,
		take,
	} = usePaginationNext();

	const totalPages = Math.ceil(total / take);

	const goToPage = useCallback(
		(page: number) => {
			const targetPage = Math.max(1, Math.min(page, totalPages)) - 1;
			setPage(targetPage);
		},
		[setPage, totalPages],
	);

	const handleRowsPerPageChange = (value: string) => {
		const newRowsPerPage = Number(value);
		setRowsPerPage(newRowsPerPage);
	};

	const { addQueryParams } = useRouteQuery();

	// Paginate forward or backward
	const paginate = (direction: 'prev' | 'next') => {
		const newPage = currentPage + (direction === 'prev' ? -1 : 1);
		goToPage(newPage + 1);
	};

	// Generate options for rows per page select
	const rowsPerPageOptions = dataPerPage?.map((count) => ({
		label: count,
		value: count,
	}));

	useEffect(() => {
		addQueryParams({
			page: currentPage,
			take: take,
		});
	}, [take, currentPage]);

	// Generate pagination buttons with ellipsis handling
	const renderPageButtons = () =>
		Array.from({ length: totalPages }, (_, index) => index).map((page) => {
			const isCurrentPage = page === currentPage;
			const shouldRenderButton =
				page === 0 || page === totalPages - 1 || Math.abs(page - currentPage) <= 2;

			if (shouldRenderButton) {
				return (
					<li key={`btn-${page}`}>
						<Button
							className={cn(
								'h-10 w-9 rounded-full font-medium transition-all',
								isCurrentPage
									? 'bg-primary text-primary-foreground hover:bg-primary/90'
									: 'bg-background text-foreground',
							)}
							variant={isCurrentPage ? 'default' : 'outline'}
							size="icon"
							onClick={() => goToPage(page + 1)}
						>
							{page + 1}
						</Button>
					</li>
				);
			}

			if (Math.abs(page - currentPage) === 3) {
				return (
					<li key={`dots-${page}`} className="mx-1 flex items-center justify-center">
						<MoreHorizontal className="h-5 w-5 text-muted-foreground" />
					</li>
				);
			}

			return null;
		});

	return (
		total > 10 && (
			<div className="flex flex-col items-center justify-between gap-4 sm:flex-row py-2">
				{isRowsAdjustable && (
					<div className="flex items-center gap-2">
						<div className="w-24">
							<Select value={`${take}`} onValueChange={handleRowsPerPageChange}>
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
									disabled={currentPage === 0}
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
									disabled={currentPage === totalPages - 1}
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
		)
	);
};
