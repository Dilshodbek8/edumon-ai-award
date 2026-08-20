import type { ProductRequestStatus } from '@esm-front/shared';
import type * as React from 'react';

/**
 * Interface representing the properties that define the allowed actions on a product.
 */
interface ProductAllowActionsProps {
	/**
	 * Indicates whether the product can be edited.
	 */
	canEdit?: boolean;

	/**
	 * Indicates whether the product can be deleted.
	 */
	canDelete?: boolean;

	/**
	 * Indicates whether to show more actions.
	 */
	showMoreAction?: boolean;
}

/**
 * Interface representing the properties for the click event handlers for product actions.
 */
interface ProductOnClickFnProps {
	/**
	 * Callback function to be called when the edit button is clicked.
	 */
	editBtnOnClick?: () => void;

	/**
	 * Callback function to be called when the delete button is clicked.
	 */
	deleteBtnOnClick?: () => void;

	/**
	 * Callback function to be called when the show more actions button is clicked.
	 */
	showMoreActionBtnOnClick?: () => void;
}

/**
 * Interface representing additional properties for the product component.
 */
interface ProductAdditionalProps {
	/**
	 * React node to be rendered in the product footer.
	 */
	productFooter?: React.ReactNode;
}

/**
 * Interface representing the actual product properties.
 */
export interface ActualProductProps {
	/**
	 * The URL of the product.
	 */
	url?: string;

	/**
	 * The title of the product.
	 */
	title: string;

	/**
	 * The description of the product.
	 */
	description?: string;

	/**
	 * The ID of the product image.
	 */
	image_id?: string;

	/**
	 * The cost of the product in coins.
	 */
	cost_coin: number;
}

/**
 * Interface representing the properties for the ProductCard component.
 * Includes properties for handling actions, additional properties, and actual product properties.
 */
export interface ProductCardProps
	extends React.HTMLAttributes<HTMLDivElement>,
		ProductOnClickFnProps,
		ProductAdditionalProps {
	/**
	 * The product details.
	 */
	product: ActualProductProps;

	/**
	 * The allowed actions on the product.
	 */
	allowActions?: ProductAllowActionsProps;

	/**
	 * The status of the product request.
	 */
	status?: ProductRequestStatus;

	/**
	 * note (optional).
	 */
	note?: string;
}
