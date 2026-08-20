import {
	type OrganizationPolicyEntity,
	useOrganizationPolicyControllerFindOneByOrgId,
} from '@esm-front/shared';
import { Dialog, DialogContentWithoutClose } from '@esm-front/shared-ui';
import { useEffect, useState } from 'react';
import useUserStore from '../../store/useUserDataStore';
import OtpForm from './otp-form';
import UrlForm from './url-form';

export default function StaffTelegram() {
	const {
		userData,
		isTelegramConnectionRequired,
		setIsTelegramConnectionRequired,
	} = useUserStore();

	const { data } =
		useOrganizationPolicyControllerFindOneByOrgId<OrganizationPolicyEntity>(
			userData?.active_org_id as string,
			{
				query: {
					enabled: !!userData?.active_org_id && !userData?.isBusinessOwner,
					queryKey: ['staff-telegram-policy', { orgId: userData?.active_org_id }],
				},
			},
		);

	const [isOtpFormOpen, setIsOtpFormOpen] = useState(false);
	const [phoneNumber, setPhoneNumber] = useState<string | null>(null);

	useEffect(() => {
		if (
			data?.is_staff_telegram_connection_required &&
			!userData?.telegram_chat_id &&
			!userData?.isBusinessOwner &&
			userData?.worker_id
		) {
			setIsTelegramConnectionRequired(true);
		}
	}, [data, userData]);

	return (
		<Dialog open={isTelegramConnectionRequired}>
			<DialogContentWithoutClose className="px-10 py-5">
				{!isOtpFormOpen ? (
					<UrlForm
						setIsOtpFormOpen={setIsOtpFormOpen}
						setPhoneNumber={setPhoneNumber}
					/>
				) : (
					<OtpForm setIsOtpFormOpen={setIsOtpFormOpen} phoneNumber={phoneNumber} />
				)}
			</DialogContentWithoutClose>
		</Dialog>
	);
}
