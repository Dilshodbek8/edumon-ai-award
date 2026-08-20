import type { Meta, StoryObj } from '@storybook/react';
import type { ProductCardProps } from '../types';
import { ProductCard, ProductCardSkeleton } from '../ui/product-card';

const meta: Meta<typeof ProductCard> = {
	title: 'ProductCard',
	component: ProductCard,
	argTypes: {
		product: {
			control: 'object',
			description:
				'The product object with title, description, cost_coin, and image URL',
		},
		allowActions: {
			control: 'object',
			description:
				'The product actions object with canEdit, canDelete, and showMoreAction properties',
		},
		productFooter: {
			control: 'object',
			description: 'Custom footer content for the product card',
		},
	},
	parameters: {
		actions: {
			argTypesRegex: '^on[A-Z].*',
		},
	},
};

export default meta;

type Story = StoryObj<ProductCardProps>;

const Template = (args: ProductCardProps) => (
	<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
		<ProductCard {...args} />
		<ProductCard {...args} />
		<ProductCard {...args} />
		<ProductCard {...args} />
	</div>
);

export const ProductRefinement: Story = {
	render: Template,
	args: {
		product: {
			title: 'Mens Cotton Jacket',
			description:
				'great outerwear jackets for Spring/Autumn/Winter, suitable for many occasions, such as working, hiking, camping, mountain/rock climbing, cycling, traveling or other outdoors. Good gift choice for you or your family member. A warm hearted love to Father, husband or son in this thanksgiving or Christmas Day.',
			cost_coin: 1000,
			url: 'https://fakestoreapi.com/img/71li-ujtlUL._AC_UX679_.jpg',
		},
		allowActions: {
			canEdit: true,
			canDelete: true,
			showMoreAction: false,
		},
	},
};

export const ProductRefinementWithActions: Story = {
	render: Template,
	args: {
		product: {
			title: 'Mens Casual Premium Slim Fit T-Shirts ',
			description:
				'Slim-fitting style, contrast raglan long sleeve, three-button henley placket, light weight & soft fabric for breathable and comfortable wearing. And Solid stitched shirts with round neck made for durability and a great fit for casual fashion wear and diehard baseball fans. The Henley style round neckline includes a three-button placket.',
			cost_coin: 1000,
			url: 'https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg',
		},
		allowActions: {
			canEdit: true,
			canDelete: true,
			showMoreAction: true,
		},
		editBtnOnClick: () => {
			alert('Edit button clicked');
		},
		deleteBtnOnClick: () => {
			alert('Delete button clicked');
		},
		showMoreActionBtnOnClick: () => {
			alert('Show more action button clicked');
		},
	},
};

export const ProductCardSkeletonGridPreview: Story = {
	render: (args) => (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
			<ProductCardSkeleton {...args} />
			<ProductCardSkeleton {...args} />
			<ProductCardSkeleton {...args} />
		</div>
	),
	args: {
		className: '',
	},
};
