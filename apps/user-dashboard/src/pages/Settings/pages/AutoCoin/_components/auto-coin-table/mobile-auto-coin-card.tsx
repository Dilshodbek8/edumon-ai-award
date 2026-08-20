import { useTranslationHook } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Badge,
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
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TAutoCoin } from '@esm-front/shared/types';
import {
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useDeleteAutoCoin } from '../../_hooks/use-delete-coin';

interface Props {
	readonly setActions: SetPageActions;
	readonly data: TAutoCoin[];
}

export const MobileAutoCoinCard: FC<Props> = ({ setActions, data }) => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const { handleDeleteAutoCoin } = useDeleteAutoCoin();
	const { translate } = useTranslationHook();

	// Handle edit
	function handleEditAutoCoin(id: string) {
		setId(id);
		setActions({ isOpen: true, type: 'update' });
	}

	return (
		<>
			{data?.map((element, index) => {
				return (
					<Card key={element?.id} className="my-2 w-full">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">№ {index + 1}</h2>
								<div className="flex gap-2">
									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
												<MoreVertical
													size={ACTIONS_ICON_SIZE}
													color="hsl(var(--foreground))"
												/>
											</div>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											side="right"
											className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none"
										>
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleEditAutoCoin(element.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleDeleteAutoCoin(element.id);
												}}
												className="flex cursor-pointer gap-2 text-red-500 text-sm hover:text-destructive hover:bg-destructive/10"
											>
												<Trash2Icon size={ACTIONS_ICON_SIZE} />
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
									label={t('Max Coin')}
									content={formatNumberWithSpace(element?.max)}
								/>
								<CardListSection
									label={t('Min Coin')}
									content={
										<div>
											{element?.min ? (
												formatNumberWithSpace(element?.min)
											) : (
												<Badge>{t('Faqat belgilangan tanga')}</Badge>
											)}
										</div>
									}
								/>
								<CardListSection
									label={t('Tanga turi')}
									content={
										<div className="flex flex-col gap-1">
											<h2 className="font-medium text-sm">
												{translate(element?.auto_coin_type, 'name')}
											</h2>
											<p className="text-xs text-muted-foreground">
												{translate(element?.auto_coin_type, 'description')}
											</p>
										</div>
									}
								/>

								<CardListSection
									label={t('Sana')}
									content={formatDateLocal(element?.created_at)}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
