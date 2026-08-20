import { useDeviceWidth } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useAuthControllerUpdateUserInfo,
} from '@esm-front/shared';
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	Button,
	ReactSelect,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { UserInfoEnum } from '@esm-front/shared/enum';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangleIcon, LogOutIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useLogout } from '../../hooks/use-logout';
import { useStudentStore } from '../../store/student-store';

export default function StudentEducationCentersSelect() {
	const { studentData, saveStudentData } = useStudentStore();
	const { t } = useTranslation();
	const { isTablet } = useDeviceWidth();
	const navigate = useNavigate();
	const location = useLocation();
	const [isSubsriptionActive, setIsSubsriptionActive] = useState(false);
	const updateStudentInformation = useAuthControllerUpdateUserInfo();
	const queryClient = useQueryClient();
	const handleLogOut = useLogout();

	const branchOptions = useMemo(() => {
		if (!studentData?.education_centers?.length) return [];

		return studentData.education_centers.map(({ branch }) => ({
			label: branch.organization?.name,
			value: branch.id,
		}));
	}, [studentData?.education_centers]);

	const handleUpdateUser = async (selectedBranchIdentifier: string) => {
		if (!selectedBranchIdentifier || !studentData) return;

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
			setIsSubsriptionActive(true);
			return;
		}

		try {
			await updateStudentInformation.mutateAsync({
				id: studentData.id!,
				data: {
					active_branch_id: selectedBranchIdentifier,
					active_org_id: selectedOrganization.branch?.org_id,
					user_type: UserInfoEnum.STUDENT,
				},
			});
			saveStudentData({
				...studentData,
				active_branch_id: selectedBranchIdentifier,
			});
			navigate(location.pathname, { replace: true });
			queryClient.invalidateQueries();
			setIsSubsriptionActive(false);
			toast.success(t('Muvaffaqiyatli yagilandi'));
		} catch (err) {
			handleApiError(err);
		}
	};

	if (!studentData?.education_centers?.length) return null;

	return (
		<>
			<ReactSelect
				onChange={(event) => {
					handleUpdateUser(event as string);
				}}
				menuPlacement={isTablet ? 'bottom' : 'top'}
				value={
					studentData?.active_branch_id ? studentData?.active_branch_id : undefined
				}
				className="w-full min-w-56 max-w-xs"
				isOptionDisabled={(option) =>
					option.value === studentData?.active_branch_id
				}
				placeholder={t('Filiallarni tanlang')}
				options={branchOptions}
			/>

			<AlertDialog open={isSubsriptionActive}>
				<AlertDialogContent
					className="w-full max-w-xl"
					style={{ zIndex: 990, pointerEvents: 'visible' }}
				>
					<AlertDialogHeader className="flex items-center gap-3">
						<div className="flex items-center justify-center h-12 w-12 rounded-full bg-red-500">
							<AlertTriangleIcon className="h-6 w-6 text-white" />
						</div>
						<AlertDialogTitle>
							{t('Foydalanish vaqtincha cheklangan')}
						</AlertDialogTitle>
						<AlertDialogDescription>
							{t("Iltimos o'quv markaz mamuriyati bilan bog'laning")}
						</AlertDialogDescription>

						<AlertDialogFooter>
							<Select
								value={studentData?.active_branch_id}
								onValueChange={handleUpdateUser}
							>
								<SelectTrigger>
									<SelectValue placeholder={t('Filiallarni tanlang')} />
								</SelectTrigger>
								<SelectContent className="w-full z-[999] relative">
									{branchOptions.map((branch) => (
										<SelectItem key={branch.value} value={branch.value}>
											{branch.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							<Button
								variant="destructive"
								icon={<LogOutIcon />}
								onClick={handleLogOut}
							>
								{t('Chiqish')}
							</Button>
						</AlertDialogFooter>
					</AlertDialogHeader>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
