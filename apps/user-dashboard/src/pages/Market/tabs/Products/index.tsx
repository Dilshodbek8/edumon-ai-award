import { parseAsString, useQueryState } from 'nuqs';
import { useProductControllerGetResource } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	Pagination,
	ProductCardSkeleton,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { Package } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import useUserStore from '../../../../store/useUserDataStore';
import { ProductsHeader } from './_components/header';
import { EmptyProductPlaceholder } from './_components/product-empty-placeholder';
import { ProductForm } from './_components/product-form';
import { ListItems } from './_components/products-items';
import {
	type FormSchemaType,
	type ProductFilterSchemaType,
	formSchema,
	productFilterSchema,
} from './schema';

import type { APIResponse } from '@esm-front/shared/types';
import type { ProductType } from '@esm-front/shared/types';
import { hasTruthyValues } from '@esm-front/shared/utils';

const Products = () => {
	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { userData } = useUserStore();
	const [, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();

	const productFilterForm = useForm<ProductFilterSchemaType>({
		resolver: zodResolver(productFilterSchema),
		mode: 'onChange',
		defaultValues: {
			ids: [userData?.active_branch_id],
		},
	});
	// Get current page and rows per page from pagination service
	const { page, take } = usePagination();

	const fields = useWatch<ProductFilterSchemaType>({
		control: productFilterForm?.control,
	});

	const activeFilterCount = useMemo(() => {
		if (!fields.ids || fields.ids.length === 0) return 0;
		const isDefaultSelection =
			fields.ids.length === 1 && fields.ids[0] === userData?.active_branch_id;
		return isDefaultSelection ? 0 : 1;
	}, [fields.ids, userData?.active_branch_id]);

	const {
		mutateAsync: fetchProducts,
		data,
		isPending,
	} = useProductControllerGetResource<APIResponse<ProductType>>();
	const products = data as unknown as APIResponse<ProductType>;

	useEffect(() => {
		if (userData?.active_branch_id || fields.ids?.length) {
			fetchProducts({
				data: {
					branch_ids: fields?.ids?.length
						? fields?.ids
						: [userData?.active_branch_id as string],
				},
			});
		}
	}, [fetchProducts, fields.ids, userData?.active_branch_id]);

	const form = useForm<FormSchemaType>({
		resolver: zodResolver(formSchema(t, userData?.isBusinessOwner!)),
		mode: 'onChange',
		defaultValues: {
			title: undefined,
			description: undefined,
			price: undefined,
			logo: undefined,
		},
	});

	const {
		formState: { dirtyFields },
		reset,
	} = form;

	// Check if there are dirty fields
	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: hasTruthyValues(dirtyFields),
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setActions({ isOpen: modalState, type: 'create' });
			form.reset();
		},
	});

	if (isPending) {
		return (
			<div className="flex flex-wrap gap-2 items-start justify-start">
				<ProductCardSkeleton />
				<ProductCardSkeleton />
				<ProductCardSkeleton />
				<ProductCardSkeleton />
				<ProductCardSkeleton />
				<ProductCardSkeleton />
			</div>
		);
	}

	return (
		<Credenza open={actions.isOpen} onOpenChange={handleStateChange}>
			{products?.data?.length === 0 && activeFilterCount === 0 && (
				<EmptyProductPlaceholder reset={reset} setActions={setActions} />
			)}
			<Form {...productFilterForm}>
				{products && (products?.data?.length > 0 || activeFilterCount > 0) && (
					<ProductsHeader
						reset={reset}
						setActions={setActions}
						total={products?.meta?.total!}
					/>
				)}
			</Form>
			<Form {...form}>
				<div className="mt-2 mb-4">
					<CredenzaContent className="px-0 pb-0 md:max-w-2xl max-w-full">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<Package className="h-5 w-5" />
							</Button>
							<CredenzaTitle>{t("Mahsulot qo'shish")}</CredenzaTitle>
							<CredenzaDescription>
								{t(
									"Bu yerdan yangi mahsulot qo'shishingiz yoki tanlangan mahsulotni tahrirlanshingiz mumkun",
								)}
							</CredenzaDescription>
						</CredenzaHeader>
						<ProductForm fetchProducts={fetchProducts} setActions={setActions} />
					</CredenzaContent>
					<ListItems
						fetchProducts={fetchProducts}
						products={products?.data as ProductType[]}
						setActions={setActions}
					/>
					<Pagination total={products?.meta?.total} />
				</div>
			</Form>
		</Credenza>
	);
};

export default Products;
