import { parseAsString, useQueryState } from 'nuqs';
import {
	type GetProductByFilterDto,
	handleApiError,
	PermissionAction,
	PermissionType,
	useProductControllerRemove,
} from '@esm-front/shared';
import { useFileUrl } from '@esm-front/shared/hooks';
import { ProductCard, useConfirm } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { ProductType } from '@esm-front/shared/types';
import type { UseMutateAsyncFunction } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import PermissionChecker from '../../../../../components/permission-handler/permissionChecker';
import useUserStore from '../../../../../store/useUserDataStore';

interface ListItemsProps {
	products: ProductType[];
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
	readonly fetchProducts: UseMutateAsyncFunction<
		unknown,
		APIResponse<ProductType>,
		{
			data: GetProductByFilterDto;
		},
		unknown
	>;
}

export const ListItems = ({
	setActions,
	products,
	fetchProducts,
}: ListItemsProps) => {
	if (!products || !products.length) return null;

	return (
		<div className="mt-2 grid grid-cols-1 lg:gap-4 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
			{products?.map((product) => (
				<ProductItem
					product={product}
					key={product.id}
					setActions={setActions}
					fetchProducts={fetchProducts}
				/>
			))}
		</div>
	);
};

export default ListItems;

interface ProductItemProps {
	product: ProductType;
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
	readonly fetchProducts: UseMutateAsyncFunction<
		unknown,
		APIResponse<ProductType>,
		{
			data: GetProductByFilterDto;
		},
		unknown
	>;
}

function ProductItem({ product, setActions, fetchProducts }: ProductItemProps) {
	const [, setId] = useQueryState('id', parseAsString);
	const { userData } = useUserStore();

	const canUpdateProduct = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.MARKET_PRODUCT,
	});
	const canDeleteProduct = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.MARKET_PRODUCT,
	});

	const handleEditProduct = (id: string) => {
		setId(id);
		setActions({ isOpen: true, type: 'update' });
	};

	const { t } = useTranslation();
	const confirm = useConfirm();

	const deleteMutation = useProductControllerRemove({
		mutation: {
			onSuccess: () => {
				toast.success(t("Muvaffaqiyatli o'chirildi"));
				if (userData?.active_branch_id) {
					fetchProducts({
						data: {
							branch_ids: [userData?.active_branch_id as string],
						},
					});
				}
			},
			onError: (err) => handleApiError(err),
		},
	});

	// Handle delete product
	const handleDeleteProduct = (id: string) => {
		confirm({
			title: t("Ushbu mahsulotni o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
		}).then(() => {
			deleteMutation.mutate({ id });
		});
	};

	const { url: imageURL } = useFileUrl({
		file: product?.image,
		fileId: product?.image_id,
	});

	return (
		<ProductCard
			key={product?.id}
			editBtnOnClick={() => handleEditProduct(product?.id)}
			deleteBtnOnClick={() => handleDeleteProduct(product?.id)}
			product={{
				...product,
				image_id: product?.image?.id ?? product?.image_id,
				url: imageURL,
			}}
			allowActions={{ canDelete: canDeleteProduct, canEdit: canUpdateProduct }}
		/>
	);
}
