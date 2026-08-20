import {
	type OrganizationPolicyEntity,
	useOrganizationPolicyControllerFindOneByOrgId,
} from '@esm-front/shared';
import { Dialog, DialogContentWithoutClose } from '@esm-front/shared-ui';
import { useEffect, useState } from 'react';
import { useStudentStore } from '../../store/student-store';
import OtpForm from './otp-form';
import UrlForm from './url-form';

export default function StudentTelegram() {
	const {
		studentData,
		isTelegramConnectionRequired,
		setIsTelegramConnectionRequired,
	} = useStudentStore();

	const { data } =
		useOrganizationPolicyControllerFindOneByOrgId<OrganizationPolicyEntity>(
			studentData?.active_org_id as string,
			{
				query: {
					enabled: !!studentData?.active_org_id,
					queryKey: [
						'student-telegram-policy',
						{ orgId: studentData?.active_org_id },
					],
				},
			},
		);

	const [isOtpFormOpen, setIsOtpFormOpen] = useState(false);
	const [phoneNumber, setPhoneNumber] = useState<string | null>(null);

	useEffect(() => {
		if (
			data?.is_student_telegram_connection_required &&
			!studentData?.telegram_chat_id
		) {
			setIsTelegramConnectionRequired(true);
		}
	}, [data, studentData]);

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
