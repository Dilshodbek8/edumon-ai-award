import type { ProductRequestStatusEnum } from '@esm-front/shared/enum';
import type { StudentType } from '../../student';
import type { UserDataProps } from '../../user-data';
import type { ProductType } from '../products';

export type TRequest = {
	product: ProductType;
	created_by: UserDataProps;
	status: ProductRequestStatusEnum;
	created_at: string;
	updated_at: string;
	note: null | string;
	id: string;
	branch_id: string;
	student_id: string;
	product_id: string;
	student: StudentType;
};
