import {
	SMSProviders,
	useSmsIntegrationControllerGetSmsIntegrationByFilter,
} from '@esm-front/shared';
import { Badge, Card, CardFooter, Skeleton, cn } from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { SmsIntegration } from '@esm-front/shared/types';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import eskizLogo from '../../../assets/photo/eskiz-logo.png';
import useUserStore from '../../../store/useUserDataStore';
import EskizModalContent from './_components/eskiz-modal-content';

export const EskizModal = React.memo(() => {
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const queryOptions = {
		organization_id: userData?.active_org_id as string,
	};

	const { data, isLoading } =
		useSmsIntegrationControllerGetSmsIntegrationByFilter<Array<SmsIntegration>>(
			queryOptions,
			{
				query: {
					queryKey: ['sms/integration', queryOptions],
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const handleCardClick = useCallback(() => {
		setActions({ isOpen: true, type: 'view' });
	}, []);

	const skeletonArray = Array.from({ length: 1 });

	if (isLoading) {
		return (
			<div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
				{skeletonArray.map((_, index) => (
					<div key={index} className="flex flex-col space-y-3">
						<Skeleton className="h-32 w-64 rounded-xl" />
						<div className="space-y-2">
							<Skeleton className="h-4 w-64" />
							<Skeleton className="h-4 w-48" />
						</div>
					</div>
				))}
			</div>
		);
	}

	const connectionStatus = data?.[0]?.provider ? (
		<Badge className={cn('!bg-green-500 text-white')}>
			✅ {t("O'rnatilgan")}
		</Badge>
	) : (
		<Badge className="!bg-red-900 text-white">❌ {t("O'rnatilmagan")}</Badge>
	);

	return (
		<Card
			onClick={handleCardClick}
			className="h-full max-w-60 cursor-pointer p-2"
		>
			<div className="flex items-center justify-center gap-2">
				<div className="h-2w-20 w-20">
					<picture>
						<source srcSet={eskizLogo} type="image/png" />
						<img src={eskizLogo} className="w-full" alt="eskiz-logo" />
					</picture>
				</div>
				<div>
					<h1 className="font-medium md:text-xl text-lg">{SMSProviders.ESKIZ}</h1>
					<p className="text-right text-gray-500 text-xs">{t('IT company')}</p>
				</div>
			</div>
			<CardFooter className="mt-2 mb-0 justify-center p-2">
				{connectionStatus}
			</CardFooter>

			{actions.isOpen && (
				<EskizModalContent
					actions={actions}
					setActions={setActions}
					data={data ? data[0] : undefined}
				/>
			)}
		</Card>
	);
});
