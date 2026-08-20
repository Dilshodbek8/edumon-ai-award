import { ProductRequestStatusEnum } from '@esm-front/shared/enum';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { productRequestsStatusOptions } from '@esm-front/shared/variables';
import { CoinsIcon, Edit, EyeIcon, Trash2 } from 'lucide-react';
import type React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib';
import type { ProductCardProps } from '../../types';
import { Badge } from '../badge';
import { Button } from '../button';
import { Card, CardContent } from '../card';

const statusStyles = {
	[ProductRequestStatusEnum.IN_PROCESS]: 'bg-orange-600 text-white',
	[ProductRequestStatusEnum.REJECTED]: 'bg-red-600 text-white',
	[ProductRequestStatusEnum.DELIVERED]: 'bg-green-600 text-white',
	[ProductRequestStatusEnum.ACCEPTED]: 'bg-blue-600 text-white',
};

export const ProductCard: React.FC<ProductCardProps> = ({
	editBtnOnClick,
	deleteBtnOnClick,
	showMoreActionBtnOnClick,
	product,
	allowActions = {
		canEdit: true,
		canDelete: true,
		showMoreAction: false,
	},
	status,
	productFooter,
	note,
	...rest
}) => {
	const { t } = useTranslation();
	const { title, description, cost_coin, url } = product;

	const currentStatus = productRequestsStatusOptions(t).find(
		(item) => item.value === status,
	);

	return (
		<Card
			{...rest}
			className={cn(
				'group relative w-full overflow-hidden shadow-sm hover:shadow-md transition-all duration-300',
				rest.className,
			)}
		>
			<div className="relative w-full h-72 overflow-hidden bg-gray-50 flex items-center justify-center">
				<img
					alt={title}
					src={url}
					loading="lazy"
					className="h-full w-full object-contain"
				/>

				<div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
			</div>

			{allowActions && (
				<div className="absolute top-2 right-2 flex space-x-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
					{allowActions.canEdit && (
						<Button
							onClick={editBtnOnClick}
							type="button"
							size="icon"
							title={t('Tahrirlash')}
							className="h-8 w-8 rounded-full bg-white/90 text-gray-700 hover:bg-white"
						>
							<Edit className="h-4 w-4" />
						</Button>
					)}
					{allowActions.canDelete && (
						<Button
							type="button"
							onClick={deleteBtnOnClick}
							size="icon"
							title={t('Oʻchirish')}
							className="h-8 w-8 rounded-full bg-white/90 text-gray-700 hover:bg-white"
						>
							<Trash2 className="h-4 w-4" />
						</Button>
					)}
					{allowActions.showMoreAction && (
						<Button
							onClick={showMoreActionBtnOnClick}
							size="icon"
							className="h-8 w-8 rounded-full bg-white/90 text-gray-700 hover:bg-white"
						>
							<EyeIcon className="h-4 w-4" />
						</Button>
					)}
				</div>
			)}

			<CardContent className="p-4 bg-background dark:bg-secondary h-full flex flex-col justify-around">
				<div className="flex flex-col gap-2 h-full">
					<div className="flex items-start justify-between gap-2 mb-2">
						<h2 className="font-semibold text-lg leading-tight line-clamp-2">
							{title}
						</h2>
						{status && (
							<Badge
								className={cn(
									'shrink-0 rounded-full border text-xs',
									currentStatus &&
										statusStyles[currentStatus.value as keyof typeof statusStyles],
								)}
							>
								{currentStatus?.label}
							</Badge>
						)}
					</div>

					{description && (
						<p className="text-gray-600 text-sm font-normal mb-2 line-clamp-2">
							{description}
						</p>
					)}
					{note && (
						<p className="text-foreground text-sm mb-2 line-clamp-2 my-2 font-semibold">
							{note}
						</p>
					)}
				</div>

				<div className="flex md:items-center items-start gap-2 justify-between flex-col md:flex-row flex-wrap sticky bottom-2">
					<span className="font-semibold text-base text-primary">
						<CoinsIcon className="mr-1 inline h-4 w-4" />
						{formatNumberWithSpace(cost_coin)} {t('coin')}
					</span>
					{productFooter}
				</div>
			</CardContent>
		</Card>
	);
};
