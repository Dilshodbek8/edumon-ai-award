import {
	handleApiError,
	useAuthControllerUpdateUserInfo,
} from '@esm-front/shared';
import {
	Button,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { UserInfoEnum } from '@esm-front/shared/enum';
import { useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useStudentStore } from '../../store/student-store';

interface Props {
	goBack: () => void;
}

export default function UpdateStudentEducationCentre({ goBack }: Props) {
	const { t } = useTranslation();
	const { studentData, saveStudentData } = useStudentStore();
	const updateStudentInformation = useAuthControllerUpdateUserInfo();
	const queryClient = useQueryClient();

	const branchOptions = useMemo(() => {
		if (!studentData?.education_centers?.length) return [];

		return studentData.education_centers.map(({ branch }) => ({
			label: branch.organization?.name,
			value: branch.id,
		}));
	}, [studentData?.education_centers]);

	const handleUpdateUser = async (selectedBranchIdentifier: string) => {
		if (!selectedBranchIdentifier || !studentData) return;

		if (!studentData?.active_org_id) {
			toast.error(t('Organization identifier not found'));
			return;
		}

		const selectedOrganization = studentData.education_centers.find(
			(branch) => branch.branch.id === selectedBranchIdentifier,
		);

		if (!selectedOrganization?.branch.organization.subscription.length) return;

		const activeSubscription =
			selectedOrganization.branch.organization.subscription.find(
				(sub) => sub.status === 'ACTIVE',
			);

		if (!activeSubscription) {
			toast.warn(t('Ushbu hisob faol emas iltimos boshqa hisobni tanlang'));
			return;
		}

		try {
			await updateStudentInformation.mutateAsync({
				id: studentData.id!,
				data: {
					active_branch_id: selectedBranchIdentifier,
					active_org_id: studentData.active_org_id,
					user_type: UserInfoEnum.STUDENT,
				},
			});
			saveStudentData({
				...studentData,
				active_branch_id: selectedBranchIdentifier,
			});
			queryClient.invalidateQueries();
			toast.success(t('Muvaffaqiyatli yagilandi'));
		} catch (err) {
			handleApiError(err);
		}
	};

	return (
		<div className="flex flex-col gap-6 p-5 items-center w-full">
			<h1 className="text-center font-semibold text-xl">
				{t('Hisobni almashtirish')}
			</h1>
			<div className="w-full">
				<Select onValueChange={handleUpdateUser}>
					<SelectTrigger>
						<SelectValue placeholder={t('Filiallarni tanlang')} />
					</SelectTrigger>
					<SelectContent>
						{branchOptions.map((branch) => (
							<SelectItem key={branch.value} value={branch.value}>
								{branch.label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>
			<Button className="w-full" onClick={goBack}>
				{t('Ortga qaytish')}
			</Button>
		</div>
	);
}
