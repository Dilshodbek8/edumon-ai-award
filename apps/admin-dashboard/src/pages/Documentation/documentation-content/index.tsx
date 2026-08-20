import {
	handleApiError,
	useDocumentationControllerFindAllContents,
	useDocumentationControllerRemoveContent,
} from '@esm-front/shared';
import {
	Button,
	DataTable,
	SearchInputComponent,
	useConfirm,
} from '@esm-front/shared-ui';
import type { DocsContent } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilterIcon } from 'lucide-react';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import documentationContentDataTableColumns from './data-table/data-table-columns';
import {
	docsContentRefinerSchema,
	type DocsContentRefinerSchema,
} from './schema';

export default function DocumentationContent() {
	const { t } = useTranslation();

	const confirm = useConfirm();
	const [menuId, setMenuId] = useQueryState('menu_id', parseAsString);
	const navigate = useNavigate();

	const abortControllerRef = useRef<AbortController | null>(null);

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const queryOptions = {
		menu_id: menuId ?? undefined,
		search: deferredQuery,
	};

	const { data, isLoading } = useDocumentationControllerFindAllContents<
		Array<DocsContent>
	>(queryOptions, {
		query: {
			queryKey: ['documentation-content', removeFalseFields(queryOptions)],
		},
	});

	const { mutateAsync: removeContent, isPending: removeContentLoading } =
		useDocumentationControllerRemoveContent();

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		return () => {
			controller.abort();
		};
	}, [deferredQuery, abortControllerRef]);

	useEffect(() => {
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, []);

	const refiner = docsContentRefinerSchema();
	const refinerForm = useForm<DocsContentRefinerSchema>({
		resolver: zodResolver(refiner),
		defaultValues: {
			menu_id: menuId ?? undefined,
		},
	});

	useEffect(() => {
		refinerForm.reset({
			menu_id: menuId ?? undefined,
		});
	}, [menuId, refinerForm]);

	const resetFilter = () => {
		setMenuId(null);
		setRefinerOpen(false);
		refinerForm.reset();
	};

	const hasFilterParams = [menuId].some(Boolean);

	const [refinerOpen, setRefinerOpen] = useState<boolean>(
		hasFilterParams || false,
	);

	const columns = documentationContentDataTableColumns({
		onEditClick: (id: string) =>
			navigate(`/documentation-content/form?documentId=${id}`),
		onDeleteClick: (id: string) =>
			confirm({
				title: t('Tasdiqlash'),
				body: t("Haqiqatdan ham bu documentation content o'chirishni xohlaysizmi?"),
				isPending: removeContentLoading,
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
			}).then((result) => {
				if (result) {
					removeContent(
						{ id },
						{
							onSuccess: () => {
								queryClient.invalidateQueries({
									queryKey: ['documentation-content'],
								});
								toast.success(t("Documentation content o'chirildi"));
							},
							onError: (err) => handleApiError(err),
						},
					);
				}
			}),
	});

	const total = data?.length;

	return (
		<div className="space-y-4">
			<div className="flex w-full flex-col gap-4">
				<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4">
					<div className="flex items-center gap-4">
						<h1 className="whitespace-nowrap font-medium text-xl">
							{t('Documentation contents')}
						</h1>
						<span
							className="inline-flex items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary text-sm"
							aria-live="polite"
						>
							{total
								? `${total} ${t('documentation contents')}`
								: `${t('Mavjud emas')}`}
						</span>
					</div>

					<div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
						<SearchInputComponent
							placeholder={t('Search documentation contents')}
							className="w-full text-base sm:w-80"
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
						<Button
							variant="secondary"
							onClick={() => setRefinerOpen((prev) => !prev)}
							icon={<FilterIcon />}
						>
							{t('Filtr')}
						</Button>
						<Button
							onClick={() => navigate('/documentation-content/form')}
							className="w-full sm:w-auto"
						>
							{t("Yangi qo'shish")}
						</Button>
					</div>
				</header>
			</div>

			<DataTable
				empty={{
					title: t('Documentation contentlar mavjud emas'),
					subtitle: t("Hali hech qanday documentation content qo'shilmagan"),
				}}
				onRowClick={(row) =>
					navigate(`/documentation-content/form?documentId=${row?.id}`)
				}
				columns={columns}
				data={data || []}
				isLoading={isLoading}
			/>
		</div>
	);
}
