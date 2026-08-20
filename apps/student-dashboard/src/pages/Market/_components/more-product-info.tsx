import type { ProductResponseDto } from '@esm-front/shared';
import { useMediaQuery } from '@esm-front/shared/hooks';
import {
	type ActualProductProps,
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	Dialog,
	DialogContent,
	DialogTitle,
	Lens,
	cn,
} from '@esm-front/shared-ui';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import {
	ChevronDown,
	ChevronUp,
	CoinsIcon,
	LockIcon,
	SendIcon,
	SparklesIcon,
	XIcon,
} from 'lucide-react';
import {
	type Dispatch,
	type SetStateAction,
	useEffect,
	useRef,
	useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useStudentStore } from '../../../store/student-store';
import { checkStudentCoinBalance } from '../utils/main';

interface Props {
	product: ActualProductProps;
	handSendRequest: (product: ProductResponseDto) => void;
	isOpen: boolean;
	setIsOpen: Dispatch<SetStateAction<boolean>>;
}

const DESCRIPTION_PREVIEW_LENGTH = 240;

export default function MoreProductInfo({
	isOpen,
	product,
	handSendRequest,
	setIsOpen,
}: Props) {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();
	const closeButtonRef = useRef<HTMLButtonElement>(null);
	const isDesktop = useMediaQuery('(min-width: 768px)');
	const [showFullDescription, setShowFullDescription] = useState(false);
	const [imageLoaded, setImageLoaded] = useState(false);

	useEffect(() => {
		if (isOpen) {
			closeButtonRef.current?.focus();
			setImageLoaded(false);
			setShowFullDescription(false);
		}
	}, [isOpen]);

	if (!product) return null;

	const balance = studentData?.coins ?? 0;
	const hasStudentBalance = checkStudentCoinBalance({
		coin_cost: balance,
		productBalance: product.cost_coin,
	});
	const coinsShort = Math.max(0, product.cost_coin - balance);

	const description = product?.description ?? '';
	const shouldTruncate = description.length > DESCRIPTION_PREVIEW_LENGTH;
	const visibleDescription =
		shouldTruncate && !showFullDescription
			? `${description.slice(0, DESCRIPTION_PREVIEW_LENGTH)}…`
			: description;

	const Content = (
		<div className="flex h-full w-full flex-col overflow-hidden md:flex-row">
			{/* IMAGE SIDE */}
			<div className="relative flex min-h-[280px] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-amber-100/40 via-background to-primary/5 dark:from-amber-900/20 dark:via-background dark:to-primary/10 md:min-h-0 md:w-[52%]">
				<span
					aria-hidden
					className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-amber-400/20 blur-3xl"
				/>
				<span
					aria-hidden
					className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-primary/15 blur-3xl"
				/>

				<div className="relative z-10 flex h-full w-full items-center justify-center p-8">
					<div className="relative aspect-square w-full max-w-sm">
						{!imageLoaded && (
							<div className="absolute inset-0 flex items-center justify-center">
								<div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
							</div>
						)}
						<Lens className="h-full w-full overflow-hidden rounded-2xl">
							<img
								src={product.url || '/placeholder.svg'}
								alt={product.title}
								className="h-full w-full rounded-2xl bg-background/40 object-contain shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)] transition-opacity duration-300"
								style={{ opacity: imageLoaded ? 1 : 0 }}
								onLoad={() => setImageLoaded(true)}
								loading="lazy"
							/>
						</Lens>
					</div>
				</div>

				{/* Desktop-only close button */}
				{isDesktop && (
					<button
						type="button"
						ref={closeButtonRef}
						onClick={() => setIsOpen(false)}
						aria-label={t('Yopish')}
						className="absolute top-4 right-4 z-20 grid h-9 w-9 place-items-center rounded-full bg-background/80 text-muted-foreground ring-1 ring-inset ring-border/60 backdrop-blur transition-colors hover:bg-background hover:text-foreground"
					>
						<XIcon className="h-4 w-4" />
					</button>
				)}
			</div>

			{/* CONTENT SIDE */}
			<div className="flex min-h-0 w-full flex-1 flex-col bg-background">
				<div className="flex-1 overflow-y-auto p-6 md:p-8">
					<span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-2.5 py-0.5 font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
						<SparklesIcon className="h-3 w-3" />
						{t("Mahsulot ma'lumotlari")}
					</span>
					<h2 className="text-balance font-medium text-2xl text-foreground leading-tight tracking-tight md:text-3xl">
						{product.title}
					</h2>

					{/* PRICE + AFFORDABILITY */}
					<div className="mt-4 flex flex-wrap items-center gap-3">
						<span className="inline-flex items-baseline gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5">
							<CoinsIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" />
							<span className="font-mono font-semibold text-foreground text-lg tabular-nums">
								{formatNumberWithSpace(product.cost_coin)}
							</span>
							<span className="font-medium text-[10px] uppercase tracking-wide text-muted-foreground">
								{t('coin')}
							</span>
						</span>

						{hasStudentBalance ? (
							<span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 font-medium text-[11px] text-emerald-700 ring-1 ring-inset ring-emerald-500/30 dark:text-emerald-400">
								<SparklesIcon className="h-3 w-3" />
								{t('Xarid qilishga yetarli')}
							</span>
						) : (
							<span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 font-medium text-[11px] text-rose-700 ring-1 ring-inset ring-rose-500/30 dark:text-rose-400">
								<LockIcon className="h-3 w-3" />
								{t('{{n}} coin yetmaydi', {
									n: formatNumberWithSpace(coinsShort),
								})}
							</span>
						)}
					</div>

					{/* DESCRIPTION */}
					{description && (
						<section className="mt-6">
							<h3 className="mb-2 font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
								{t('Mahsulot haqida')}
							</h3>
							<p className="whitespace-pre-wrap text-foreground/90 text-sm leading-relaxed">
								{visibleDescription}
							</p>
							{shouldTruncate && (
								<button
									type="button"
									onClick={() => setShowFullDescription((prev) => !prev)}
									className="mt-2 inline-flex items-center gap-1 font-medium text-primary text-xs transition-colors hover:text-primary/80"
								>
									{showFullDescription ? (
										<>
											<ChevronUp className="h-3.5 w-3.5" />
											{t("Kamroq ko'rsatish")}
										</>
									) : (
										<>
											<ChevronDown className="h-3.5 w-3.5" />
											{t('Batafsil')}
										</>
									)}
								</button>
							)}
						</section>
					)}

					{/* BALANCE CONTEXT */}
					<section className="mt-6 rounded-xl border border-border/60 bg-layout-background/50 p-4">
						<div className="flex items-center justify-between">
							<span className="font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
								{t('Sizning balansingiz')}
							</span>
							<span className="font-mono font-semibold text-foreground text-sm tabular-nums">
								{formatNumberWithSpace(balance)} {t('coin')}
							</span>
						</div>
						<div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
							<div
								className={cn(
									'h-full rounded-full transition-all duration-500',
									hasStudentBalance
										? 'bg-gradient-to-r from-amber-400 to-amber-600'
										: 'bg-gradient-to-r from-rose-400 to-rose-600',
								)}
								style={{
									width: `${Math.min(100, (balance / Math.max(1, product.cost_coin)) * 100)}%`,
								}}
							/>
						</div>
						<p className="mt-1.5 text-[11px] text-muted-foreground">
							{hasStudentBalance
								? t('Xarid qilsangiz {{n}} coin qoladi', {
										n: formatNumberWithSpace(balance - product.cost_coin),
									})
								: t('Xarid qilish uchun yana {{n}} coin to‘plang', {
										n: formatNumberWithSpace(coinsShort),
									})}
						</p>
					</section>
				</div>

				{/* FOOTER */}
				<div className="sticky bottom-0 left-0 flex gap-3 border-border/60 border-t bg-background/80 p-4 backdrop-blur-md md:p-6">
					<Button
						type="button"
						variant="outline"
						className="h-11 flex-1 md:flex-none md:min-w-[120px]"
						onClick={() => setIsOpen(false)}
					>
						{t('Yopish')}
					</Button>
					<Button
						disabled={!hasStudentBalance}
						className="h-11 flex-1 gap-1.5"
						onClick={() => handSendRequest(product as unknown as ProductResponseDto)}
					>
						<SendIcon className="h-4 w-4" />
						{t("So'rov yuborish")}
					</Button>
				</div>
			</div>
		</div>
	);

	return isDesktop ? (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogContent className="mx-auto h-[88vh] max-h-[880px] w-full max-w-5xl overflow-hidden rounded-2xl border-none bg-background p-0 shadow-2xl">
				<VisuallyHidden>
					<DialogTitle>{product.title}</DialogTitle>
				</VisuallyHidden>
				{Content}
			</DialogContent>
		</Dialog>
	) : (
		<Credenza open={isOpen} onOpenChange={setIsOpen}>
			<CredenzaContent className="h-[92vh] max-h-[calc(100vh-40px)] w-full max-w-full overflow-hidden rounded-t-2xl p-0 shadow-2xl">
				<CredenzaHeader className="sr-only">
					<CredenzaTitle>{product.title}</CredenzaTitle>
					<CredenzaDescription>{t("Mahsulot ma'lumotlari")}</CredenzaDescription>
				</CredenzaHeader>
				{Content}
			</CredenzaContent>
		</Credenza>
	);
}
