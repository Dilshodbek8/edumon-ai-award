import { usePagination } from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { RoleData } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { FileEditIcon, MinusIcon, MoreVertical, TrashIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

type Props = {
	data: Array<RoleData>;
	handleRemoveRoleById: (id: string) => void;
};

export default function RoleDataTableMobile({
	data,
	handleRemoveRoleById,
}: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { page, take } = usePagination();

	return (
		<>
			{data?.map((element, index) => {
				return (
					<Card
						onClick={(event) => {
							event.stopPropagation();
							navigate(element.id);
						}}
						key={element.id}
						className="my-2 w-full cursor-pointer shadow-sm"
					>
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">
									Nº
									{calculatePaginatedRowIndex({
										page,
										take,
										rowIndex: index,
									})}
								</h2>
								<div className="flex gap-2">
									<DropdownMenu>
										<DropdownMenuTrigger
											onClick={(event) => event.stopPropagation()}
											asChild
										>
											<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
												<MoreVertical
													size={ACTIONS_ICON_SIZE}
													color="hsl(var(--foreground))"
												/>
											</div>
										</DropdownMenuTrigger>
										<DropdownMenuContent className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none">
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													navigate(element.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<FileEditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleRemoveRoleById(element.id);
												}}
												className="flex cursor-pointer gap-2 text-red-500 text-sm hover:text-destructive hover:bg-destructive/10"
											>
												<TrashIcon size={ACTIONS_ICON_SIZE} />
												{t("O'chirish")}
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={<EllipsesText name={element?.name} />}
									label={t('Nomi')}
								/>

								<CardListSection
									content={
										element?.description ? (
											<EllipsesText name={element?.description} />
										) : (
											<MinusIcon />
										)
									}
									label={t('Tavsif')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
