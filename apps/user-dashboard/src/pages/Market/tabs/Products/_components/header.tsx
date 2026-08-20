import { PermissionAction, PermissionType } from '@esm-front/shared';
import { Button, FilterToggleButton } from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { PlusIcon } from 'lucide-react';
import {
	type Dispatch,
	type FC,
	type SetStateAction,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from 'react';
import { type UseFormReset, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import PermissionWrapper from '../../../../../components/permission-handler/permissionWrapper';
import useUserStore from '../../../../../store/useUserDataStore';
import type { FormSchemaType, ProductFilterSchemaType } from '../schema';
import { FilterProduct } from './filter-product';

interface Props {
	readonly total: number;
	readonly reset: UseFormReset<FormSchemaType>;
	readonly setActions: Dispatch<SetStateAction<PageActionsProps>>;
}

export const ProductsHeader: FC<Props> = ({ total, setActions, reset }) => {
	const { t } = useTranslation();

	const { userData } = useUserStore();
	const { watch } = useFormContext<ProductFilterSchemaType>();
	const ids = watch('ids');

	const activeFilterCount = useMemo(() => {
		if (!ids || ids.length === 0) return 0;
		const isDefaultSelection =
			ids.length === 1 && ids[0] === userData?.active_branch_id;
		return isDefaultSelection ? 0 : 1;
	}, [ids, userData?.active_branch_id]);

	const [isFilterOpen, setIsFilterOpen] = useState(false);

	useEffect(() => {
		if (activeFilterCount > 0) setIsFilterOpen(true);
	}, [activeFilterCount]);

	const toggleFilter = useCallback(() => setIsFilterOpen((prev) => !prev), []);

	const handleCreateProduct = () => {
		setActions({ isOpen: true, type: 'create' });
		reset({
			branches: [userData?.active_branch_id],
			description: undefined,
			logo: undefined,
			price: undefined,
			title: undefined,
		});
	};

	return (
		<>
			<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
				<div className="responsive-mobile:mb-2 flex flex-wrap items-center gap-2">
					<h1 className="font-medium md:text-xl text-lg">
						{t("Mahsulotlar ro'yhati")}
					</h1>
					<span
						className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
						aria-live="polite"
					>
						{total ? `${total} ${t('mahsulot')}` : `${t('Mavjud emas')}`}
					</span>
				</div>
				<div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
					<PermissionWrapper
						action={PermissionAction.CREATE}
						type={PermissionType.MARKET_PRODUCT}
					>
						<Button aria-label="Add product" onClick={handleCreateProduct}>
							<PlusIcon className="h-5 w-5" />
							<span className="ml-1">{t("Mahsulot qo'shish")}</span>
						</Button>
					</PermissionWrapper>
					<FilterToggleButton
						activeCount={activeFilterCount}
						onClick={toggleFilter}
					/>
				</div>
			</header>
			{isFilterOpen ? (
				<FilterProduct open={isFilterOpen} activeCount={activeFilterCount} />
			) : null}
		</>
	);
};
