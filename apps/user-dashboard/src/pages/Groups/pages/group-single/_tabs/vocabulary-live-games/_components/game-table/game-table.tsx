import { Button, DataTable } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { GameListItemDto } from '@esm-front/shared';
import { Gamepad2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GameColumns } from './game-cols';

type Props = {
	readonly setActions: SetPageActions;
	readonly data: GameListItemDto[];
	readonly isLoading: boolean;
};

export function GameTable({ setActions, data, isLoading }: Props) {
	const { columns } = GameColumns({ setActions });
	const { t } = useTranslation();
	return (
		<DataTable
			empty={{
				title: t("Siz hali hech qanday o'yin yaratmagansiz"),
				subtitle: t("Talabalar uchun jonli o'yin yaratish orqali boshlang!"),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<Gamepad2 className="h-6 w-6" />
					</Button>
				),
			}}
			columns={columns}
			data={data}
			isLoading={isLoading}
		/>
	);
}
