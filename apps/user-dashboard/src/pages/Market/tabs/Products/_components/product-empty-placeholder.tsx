import { Button } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import { PlusIcon, ShoppingCart } from 'lucide-react';
import type { UseFormReset } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';
import type { FormSchemaType } from '../schema';

type Props = {
	readonly reset: UseFormReset<FormSchemaType>;
	readonly setActions: SetPageActions;
};

export const EmptyProductPlaceholder = ({ setActions, reset }: Props) => {
	const { t } = useTranslation();
	const { userData } = useUserStore();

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
		<main className="grid place-items-center px-6 py-24 sm:py-32 lg:px-8">
			<div className="mx-auto max-w-md text-center">
				<div className="mx-auto w-max rounded-full border p-5">
					<ShoppingCart />
				</div>
				<h1 className="mt-4 font-medium text-gray-900 text-xl tracking-tight sm:text-2xl dark:text-foreground">
					{t("Mahsulotlar ro'yhati mavjud emas")}
				</h1>
				<p className="mt-2 text-base text-gray-600 leading-7 dark:text-gray-300">
					{t("Ushbu filialga hali hech qanday mahsulot qo'shmagansiz.")}
				</p>
				<Button
					className="mx-auto mt-2 text-center"
					icon={<PlusIcon className="h-5 w-5" />}
					onClick={handleCreateProduct}
				>
					{t("Mahsulot qo'shish")}
				</Button>
			</div>
		</main>
	);
};
