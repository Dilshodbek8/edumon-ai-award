import type {
	AccessorColumnDef,
	DisplayColumnDef,
	GroupColumnDef,
} from '@tanstack/react-table';

export type FixedPosition = 'left' | 'right';

export type ColRelatedProps = {
	fixed?: FixedPosition;
	cellId?: string;
	width?: number;
	gap?: number;
};

export type ExtendedDisplayColumnDef<TData, TValue> = DisplayColumnDef<
	TData,
	TValue
> &
	ColRelatedProps;
export type ExtendedGroupColumnDef<TData, TValue> = GroupColumnDef<
	TData,
	TValue
> &
	ColRelatedProps;
export type ExtendedAccessorColumnDef<TData, TValue> = AccessorColumnDef<
	TData,
	TValue
> &
	ColRelatedProps;
