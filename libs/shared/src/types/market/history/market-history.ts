import type { ProductType } from '../products';

export type MarketHistoryProps = {
	product: ProductType;
	description: string;
	price: number;
	sold_amount: number;
	created_at: string;
	id: string;
};
