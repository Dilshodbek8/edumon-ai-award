import type { ProductResponseDto } from '@esm-front/shared';
import { useFileUrl } from '@esm-front/shared/hooks';
import {
	Button,
	ProductCard,
	type ActualProductProps,
	cn,
} from '@esm-front/shared-ui';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { CoinsIcon, LockIcon, SendIcon, SparklesIcon } from 'lucide-react';
import { useState } from 'react';
import Confetti from 'react-confetti';
import { useTranslation } from 'react-i18next';
import { useStudentStore } from '../../../store/student-store';
import { useSendRequest } from '../_hooks/use-send-request';
import { checkStudentCoinBalance } from '../utils/main';
import MoreProductInfo from './more-product-info';

interface Props {
	readonly products: Array<ProductResponseDto>;
}

function ProductItem({
	product,
	hasStudentBalance,
	loadingProduct,
	coinsShort,
	handSendRequest,
	onShowMore,
}: {
	product: ProductResponseDto;
	hasStudentBalance: boolean;
	loadingProduct: string | null;
	coinsShort: number;
	handSendRequest: (product: ProductResponseDto) => void;
	onShowMore: (product: ProductResponseDto, url: string) => void;
}) {
	const { t } = useTranslation();
	const { url } = useFileUrl({
		file: product.image,
		fileId: product.image_id,
	});

	return (
		<div
			className={cn('relative transition-all', !hasStudentBalance && 'opacity-80')}
		>
			{!hasStudentBalance && (
				<span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-1 font-medium text-[10px] text-rose-700 ring-1 ring-inset ring-rose-500/30 backdrop-blur dark:text-rose-400">
					<LockIcon className="h-2.5 w-2.5" />
					{t('{{n}} coin yetmaydi', { n: formatNumberWithSpace(coinsShort) })}
				</span>
			)}
			<ProductCard
				allowActions={{
					canEdit: false,
					canDelete: false,
					showMoreAction: true,
				}}
				product={{
					...product,
					url: url as string,
				}}
				productFooter={
					<Button
						disabled={!hasStudentBalance}
						loading={loadingProduct === product.id}
						className="w-full gap-1.5 md:w-max"
						onClick={() => handSendRequest(product)}
					>
						<SendIcon className="h-3.5 w-3.5" />
						{t("So'rov yuborish")}
					</Button>
				}
				showMoreActionBtnOnClick={() => {
					onShowMore(product, url as string);
				}}
			/>
		</div>
	);
}

export function ProductsSection({ products }: Props) {
	const { studentData } = useStudentStore();
	const balance = studentData?.coins ?? 0;
	const [showMoreProductInfo, setShowMoreProductInfo] = useState(false);
	const [selectedProduct, setSelectedProduct] =
		useState<ActualProductProps | null>(null);
	const [confetti, setConfetti] = useState(false);
	const [loadingProduct, setLoadingProduct] = useState<string | null>(null);

	const { handSendRequest } = useSendRequest({
		setConfetti,
		setLoadingProduct,
		setShowMoreProductInfo,
	});

	return (
		<>
			<div className="grid grid-cols-1 gap-6 min-[500px]:grid-cols-2 lg:grid-cols-3">
				{products?.map((product) => {
					const hasStudentBalance = checkStudentCoinBalance({
						coin_cost: balance,
						productBalance: product.cost_coin,
					});
					const coinsShort = Math.max(0, product.cost_coin - balance);
					return (
						<ProductItem
							key={product.id}
							product={product}
							hasStudentBalance={hasStudentBalance}
							loadingProduct={loadingProduct}
							coinsShort={coinsShort}
							handSendRequest={handSendRequest}
							onShowMore={(prod, url) => {
								setSelectedProduct({ ...prod, url });
								setShowMoreProductInfo(true);
							}}
						/>
					);
				})}
			</div>
			<MoreProductInfo
				product={selectedProduct!}
				isOpen={showMoreProductInfo}
				handSendRequest={handSendRequest}
				setIsOpen={setShowMoreProductInfo}
			/>
			{confetti && (
				<Confetti
					width={window.innerWidth}
					height={window.innerHeight}
					recycle={false}
					numberOfPieces={250}
					gravity={0.25}
				/>
			)}
		</>
	);
}

// Re-exported so other modules can reuse the lock-state decoration if needed.
export const AffordabilityHint = ({
	productCost,
	balance,
}: {
	productCost: number;
	balance: number;
}) => {
	const { t } = useTranslation();
	const hasBalance = checkStudentCoinBalance({
		coin_cost: balance,
		productBalance: productCost,
	});
	if (hasBalance) {
		return (
			<span className="inline-flex items-center gap-1 font-medium text-[11px] text-emerald-600 dark:text-emerald-400">
				<SparklesIcon className="h-3 w-3" />
				{t('Coin yetadi')}
			</span>
		);
	}
	return (
		<span className="inline-flex items-center gap-1 font-medium text-[11px] text-rose-600 dark:text-rose-400">
			<CoinsIcon className="h-3 w-3" />
			{t('{{n}} coin yetmaydi', {
				n: formatNumberWithSpace(productCost - balance),
			})}
		</span>
	);
};
