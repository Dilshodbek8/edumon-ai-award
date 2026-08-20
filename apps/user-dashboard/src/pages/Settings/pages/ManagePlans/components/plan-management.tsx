import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useSubscriptionControllerCancelSubscription,
} from '@esm-front/shared';
import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	useConfirm,
} from '@esm-front/shared-ui';
import { BillingInterval } from '@esm-front/shared';
import type { OrgSubscriptionType } from '@esm-front/shared/types';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import PermissionWrapper from '@user-dashboard/components/permission-handler/permissionWrapper';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

interface Props {
	readonly subscription: OrgSubscriptionType[];
}

const PlanManagement: React.FC<Props> = ({ subscription }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { mutate } = useSubscriptionControllerCancelSubscription();

	const confirm = useConfirm();

	const billingIntervalMap: Partial<Record<BillingInterval, string>> = {
		[BillingInterval.MONTH]: t('Oylik'),
		[BillingInterval.YEAR]: t('Yillik'),
	};

	function handleCancelSubscription(subscriptionId: string) {
		confirm({
			title: t('Obuna rejani bekor qilish'),
			body: t(
				'Agar rejangizni bekor qilishni tanlasangiz, hisob-kitob davri tugaguniga qadar xizmatlardan foydalanishda davom etasiz.',
			),
			actionButton: t('Obuna rejani bekor qilish'),
			cancelButton: t('Ortga qaytish'),
		}).then(() => {
			mutate(
				{ id: subscriptionId },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['subscription/organization'],
						});
						toast.success(t('Obuna rejani bekor qilish muvaffaqiyatli'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	}

	return (
		<div>
			<div className="mb-6 space-y-2">
				<h1 className="lg:text-xl font-semibold text-lg my-2">
					{t('Tarifingizni boshqaring')}
				</h1>
				<p className="text-muted-foreground lg:text-base text-sm">
					{t('Obuna rejangizni yangilang')}
				</p>
			</div>

			{subscription?.map((sub) => {
				const { id, plan, plan_price, plan_id } = sub;
				const price = plan_price?.amount;
				const interval = plan_price?.interval as BillingInterval;

				return (
					<div key={id} className="space-y-4">
						<Card className="bg-accent border">
							<CardHeader>
								<div className="flex items-center justify-between gap-4 flex-wrap">
									<div className="max-w-xl space-y-2">
										<CardTitle className="text-xl font-medium">{plan?.name}</CardTitle>
										<CardDescription className="text-base text-muted-foreground">
											{plan?.description}
										</CardDescription>
									</div>
									<PermissionWrapper
										action={PermissionAction.UPDATE}
										type={PermissionType.SUBSCRIPTION}
									>
										<Button
											onClick={() =>
												navigate(
													`/settings/pricing?currentPlanId=${plan_id}&subscriptionId=${sub?.id}`,
												)
											}
											size="md"
										>
											{t('Yangilash')}
										</Button>
									</PermissionWrapper>
								</div>
							</CardHeader>

							<CardContent>
								{price && (
									<div className="text-xl font-medium flex items-center gap-1">
										<span className="text-zinc-900 dark:text-zinc-50">
											{formatNumberWithSpace(price)}
										</span>
										<span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
											/ {billingIntervalMap[interval]}
										</span>
									</div>
								)}
							</CardContent>
						</Card>

						<PermissionWrapper
							action={PermissionAction.DELETE}
							type={PermissionType.SUBSCRIPTION}
						>
							<Card className="bg-accent border">
								<CardHeader>
									<CardTitle className="lg:text-lg text-base font-medium">
										{t('Obuna rejani bekor qilish')}
									</CardTitle>
									<CardDescription className="xl:text-base text-sm text-muted-foreground">
										{t(
											'Agar rejangizni bekor qilishni tanlasangiz, hisob-kitob davri tugaguniga qadar xizmatlardan foydalanishda davom etasiz.',
										)}
									</CardDescription>
								</CardHeader>
								<CardContent>
									<Button
										onClick={() => handleCancelSubscription(id)}
										variant="destructive"
										size="sm"
									>
										{t('Bekor qilish')}
									</Button>
								</CardContent>
							</Card>
						</PermissionWrapper>
					</div>
				);
			})}
		</div>
	);
};

export default PlanManagement;
