import { Button } from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { OrgSubscriptionPlansFormSchema } from '../_schema';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function OrgSubscriptionsHeader({ setOpen }: Props) {
	const { t } = useTranslation();
	const { reset } = useFormContext<OrgSubscriptionPlansFormSchema>();

	function makeSubscription() {
		reset({
			plan: {
				plan_id: undefined,
				plan_price_id: undefined,
			},
		});
		setOpen(true);
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">{t('Tashkilot obunasi')}</h1>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					onClick={makeSubscription}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<Plus className="h-5 w-5" />
					<span className="ml-1">{t('Obuna yaratish')}</span>
				</Button>
			</div>
		</header>
	);
}
