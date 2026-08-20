import { useTranslationHook, useLocale } from '@esm-front/shared/hooks';
import {
	type BillingInterval,
	handleApiError,
	useAddOnControllerFindAllAddOns,
	useAddOnControllerGetPurchasedAddOns,
	useAddOnControllerPurchaseAddOn,
} from '@esm-front/shared';
import {
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	EmptyPlaceholder,
	FullScreenLoader,
	Label,
	NumberInput,
	Switch,
	Wrapper,
} from '@esm-front/shared-ui';
import type {
	TAddOnsDto,
	TPaymentLinkResponse,
	TPurchasedAddOnDto,
} from '@esm-front/shared/types';
import { formatCurrency } from '@esm-front/shared/utils';
import { intervalOptions } from '@esm-front/shared/variables';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../store/useUserDataStore';

export default function AddOnsContent() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { translate } = useTranslationHook();
	const { currentLocalDateStringLang } = useLocale();

	const [selectedAddOn, setSelectedAddOn] = useState<TAddOnsDto | null>(null);
	const [quantity, setQuantity] = useState<number>(1);
	const [purchasedAddOnsMap, setPurchasedAddOnsMap] = useState<
		Map<string, number>
	>(new Map());
	const [isAddOnModalOpen, setIsAddOnModalOpen] = useState(false);

	const { data: allAddOns, isLoading: isLoadingAllAddOns } =
		useAddOnControllerFindAllAddOns<Array<TAddOnsDto>>();

	const queryClient = useQueryClient();

	const { data: purchasedAddOns } = useAddOnControllerGetPurchasedAddOns<
		Array<TPurchasedAddOnDto>
	>(
		{
			organization_id: userData?.active_org_id as string,
		},
		{
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: [
					'purchased-addons',
					{ organization_id: userData?.active_org_id },
				],
			},
		},
	);

	const { mutateAsync: purchaseAddOn, isPending: isPurchaseAddOnLoading } =
		useAddOnControllerPurchaseAddOn();

	useEffect(() => {
		if (purchasedAddOns) {
			// Key by the catalog addon id (addon_id) so it matches the cards in
			// `allAddOns`, and only count ACTIVE rows with credits left. The list
			// items are SubscriptionAddOn rows, so `id` is NOT the addon id.
			const map = new Map<string, number>();
			purchasedAddOns.forEach((purchased) => {
				if (
					purchased.status === 'ACTIVE' &&
					(purchased.remaining_amount ?? 0) > 0
				) {
					map.set(
						purchased.addon_id,
						(map.get(purchased.addon_id) || 0) + (purchased.remaining_amount ?? 0),
					);
				}
			});
			setPurchasedAddOnsMap(map);
		}
	}, [purchasedAddOns]);

	function handleAddOnSelect(item: TAddOnsDto) {
		setSelectedAddOn(item);
		setQuantity(1);
		setIsAddOnModalOpen(true);
	}

	function confirmAddOn() {
		if (selectedAddOn) {
			purchaseAddOn(
				{
					id: selectedAddOn.id,
					data: {
						quantity: quantity,
						organization_id: userData?.active_org_id as string,
					},
				},
				{
					onSuccess: (response: unknown) => {
						const checkoutURL = (response as unknown as TPaymentLinkResponse)
							.checkout_url;
						setIsAddOnModalOpen(false);
						setSelectedAddOn(null);
						setQuantity(1);
						// Credits are granted out-of-band after Payme confirms payment;
						// invalidate so the purchased list refetches when the user returns.
						queryClient.invalidateQueries({ queryKey: ['purchased-addons'] });
						if (checkoutURL) window.open(checkoutURL);
					},
					onError: (err) => {
						handleApiError(err);
					},
				},
			);
		}
	}

	function cancelAddOn() {
		setIsAddOnModalOpen(false);
		setSelectedAddOn(null);
		setQuantity(1);
	}

	function handleQuantityChange(value: number) {
		if (!Number.isNaN(value) && value > 0) {
			setQuantity(value);
		} else if (!value) {
			setQuantity(1);
		}
	}

	function calculateTotalPrice(): number {
		if (!selectedAddOn) return 0;
		return selectedAddOn.price * quantity;
	}

	if (isLoadingAllAddOns || isPurchaseAddOnLoading) {
		return <FullScreenLoader />;
	}

	return (
		<Wrapper>
			<div className="flex flex-col gap-6 max-w-screen-2xl mx-auto w-full p-4">
				{allAddOns?.length ? (
					<div className="flex flex-col gap-2">
						<div className="flex items-center gap-3">
							<div className="flex flex-col gap-2">
								<h1 className="text-lg md:text-xl font-bold tracking-tight">
									{t("Qo'shimcha xizmatlar")}
								</h1>
								<p className="text-muted-foreground lg:text-base text-sm">
									{t(
										"Tizim funksionalligini oshirish uchun qo'shimcha xizmatlarni faollashtiring",
									)}
								</p>
							</div>
						</div>
					</div>
				) : null}

				{allAddOns?.length ? (
					<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
						{allAddOns?.map((item) => {
							const purchasedQuantity = purchasedAddOnsMap.get(item.id) || 0;
							const isPurchased = purchasedQuantity > 0;

							return (
								<Card
									key={item.id}
									className="overflow-hidden group hover:shadow-md transition-shadow"
								>
									<CardHeader className="pb-3">
										<CardTitle className="text-lg font-semibold">
											{translate(item, 'name')}
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="flex flex-col gap-4">
											<div className="bg-gradient-to-r from-primary/10 to-blue-200/30 p-4 rounded-lg h-24 flex items-center justify-center">
												<div className="text-2xl font-bold items-center justify-center text-center text-foreground flex">
													{formatCurrency(
														item.price,
														currentLocalDateStringLang,
														'UZS',
														0,
														false,
													)}
													<span className="text-sm text-muted-foreground block mt-1">
														/ {item?.credits_per_period || item?.quantity} {t('credit')} /{' '}
														{
															intervalOptions(t).find(
																(i) =>
																	i.value ===
																	(item.billing_interval as unknown as BillingInterval),
															)?.label
														}
													</span>
												</div>
											</div>

											{translate(item, 'description') && (
												<p className="text-sm text-muted-foreground">
													{translate(item, 'description')}
												</p>
											)}

											{isPurchased && (
												<div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-950/30 rounded-md">
													<CheckCircle className="h-4 w-4 text-green-600" />
													<span className="text-sm text-green-700 dark:text-green-300">
														{t('Faol')} ({purchasedQuantity} {t('ta')})
													</span>
												</div>
											)}

											<div className="flex items-center justify-between pt-2">
												<div className="flex items-center gap-2">
													<Switch
														id={`enable-addon-${item.id}`}
														checked={isPurchased}
														onCheckedChange={() => !isPurchased && handleAddOnSelect(item)}
														disabled={isPurchased}
													/>
													<Label
														htmlFor={`enable-addon-${item.id}`}
														className="cursor-pointer"
													>
														{isPurchased ? t('Xarid qilingan') : t('Xarid qilish')}
													</Label>
												</div>
											</div>
										</div>
									</CardContent>
								</Card>
							);
						})}
					</div>
				) : (
					<EmptyPlaceholder>
						<EmptyPlaceholder.Title>
							{t("Qo'shimcha xizmatlar ro'yhati topilmadi")}
						</EmptyPlaceholder.Title>
						<EmptyPlaceholder.Description>
							{t("Hozirda hech qanday qo'shimcha xizmat yaratilmagan")}
						</EmptyPlaceholder.Description>
					</EmptyPlaceholder>
				)}

				<Dialog open={isAddOnModalOpen} onOpenChange={setIsAddOnModalOpen}>
					<DialogContent className="sm:max-w-lg">
						<DialogHeader className="flex flex-col gap-2">
							<DialogTitle>
								{selectedAddOn && translate(selectedAddOn, 'name')}
							</DialogTitle>
							<DialogDescription>
								{selectedAddOn && translate(selectedAddOn, 'description')}
							</DialogDescription>
						</DialogHeader>

						<div className="grid gap-4 py-4">
							<div className="flex flex-col gap-2">
								<Label className="text-sm font-medium">
									{t("Qo'shimcha xabar kreditlari")}
								</Label>
								<div className="flex items-center gap-2">
									<span className="text-sm text-muted-foreground">
										{t('Men xarid qilmoqchiman')}
									</span>
									<div className="flex items-center gap-1">
										<NumberInput
											min={1}
											step={1}
											value={quantity}
											onValueChange={(value) => handleQuantityChange(value as number)}
											suffix={t('ta')}
											className="w-32 text-center"
										/>
									</div>
									<span className="text-sm text-muted-foreground">
										{t("qo'shimcha xabar kreditlari")}
									</span>
								</div>
							</div>

							<div className="flex items-center gap-5 w-full">
								<Label htmlFor="total" className="text-right font-medium">
									{t('Jami')}
								</Label>
								<div id="total">
									<span className="font-bold text-lg">
										{selectedAddOn &&
											formatCurrency(
												calculateTotalPrice(),
												currentLocalDateStringLang,
												'UZS',
												0,
												false,
											)}
									</span>
									<span className="text-sm text-muted-foreground ml-2">
										/{' '}
										{quantity *
											(selectedAddOn?.credits_per_period ||
												selectedAddOn?.quantity ||
												1)}{' '}
										{t('ta (credit)')}
									</span>
									{selectedAddOn?.is_recurring && (
										<span className="text-sm font-normal text-muted-foreground ml-1">
											/{' '}
											{
												intervalOptions(t).find(
													(i) =>
														i.value ===
														(selectedAddOn.billing_interval as unknown as BillingInterval),
												)?.label
											}
										</span>
									)}
								</div>
							</div>
						</div>

						<DialogFooter>
							<Button
								variant="outline"
								size="md"
								className="border-grey-500 hover:border-grey-600"
								onClick={cancelAddOn}
							>
								{t('Bekor qilish')}
							</Button>
							<Button size="md" onClick={confirmAddOn}>
								{t('Tasdiqlash')}
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</div>
		</Wrapper>
	);
}
