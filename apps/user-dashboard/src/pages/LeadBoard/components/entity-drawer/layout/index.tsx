import {
	type CreateStudentFromLeadDto,
	handleApiError,
	PermissionAction,
	PermissionType,
	StudentStatusInGroup,
	useLeadBoardControllerCreateLeadFromLead,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	ScrollArea,
} from '@esm-front/shared-ui';
import type { EntType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode, useState } from 'react';
import { useForm, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { z } from 'zod';
import PermissionWrapper from '../../../../../components/permission-handler/permissionWrapper';
import useUserStore from '../../../../../store/useUserDataStore';
import useRefreshLeadBoard from '../../../hooks/useRefreshLeadBoard';
import EntAddToGroup from '../ent-assign-group';

interface Props {
	children: ReactNode;
	readonly onSubmit: () => void;
	readonly isPending: boolean;
	readonly lead: EntType;
}

const EntFormLayout: React.FC<Props> = ({
	children,
	onSubmit,
	isPending,
	lead,
}) => {
	const form = useFormContext();
	const { t } = useTranslation();
	const createMutation = useLeadBoardControllerCreateLeadFromLead();
	const { userData } = useUserStore();
	const refreshLeadBoard = useRefreshLeadBoard();
	const [isOpenModal, setIsOpenModal] = useState<boolean>(false);

	const entStudentSchema = z.object({
		group_id: z.string(),
		created_by: z.string(),
		lead_id: z.string(),
		branch_id: z.string(),
		status: z.nativeEnum(StudentStatusInGroup, {
			required_error: t('Majburiy maydon'),
		}),
		start_date: z.date().optional().nullable(),
	});

	const formStudent = useForm<z.infer<typeof entStudentSchema>>({
		resolver: zodResolver(entStudentSchema),
		defaultValues: {
			branch_id: userData?.active_branch_id,
			created_by: userData?.worker_id!,
			lead_id: lead?.id,
			group_id: '',
		},
	});

	const createStudentFromLead = (data: z.infer<typeof entStudentSchema>) => {
		const submitData: CreateStudentFromLeadDto = {
			created_by: userData?.worker_id!,
			branch_id: userData?.active_branch_id as string,
			lead_id: lead?.id,
			group_id: data?.group_id,
			started_date: data?.start_date?.toISOString() as string,
			status_in_group: data?.status as StudentStatusInGroup,
		};
		createMutation.mutateAsync(
			{ data: submitData },
			{
				onSuccess: () => {
					refreshLeadBoard();
					toast.success(t("Muvaffaqiyatli qo'shildi"));
					setIsOpenModal(false);
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	const {
		formState: { isValid, isDirty },
	} = form;

	return (
		<div className="flex h-[calc(100vh-210px)] flex-col">
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="relative flex flex-1 flex-col overflow-hidden"
			>
				<ScrollArea className="flex-1 overflow-auto px-4 py-4">
					{children}
				</ScrollArea>
				<CredenzaFooter className="sticky bottom-0 left-0 z-10 w-full bg-background">
					<div className="grid w-full grid-cols-1 gap-4 px-4 py-6   md:grid-cols-3">
						<CredenzaClose asChild>
							<Button
								variant="outline"
								type="button"
								className="w-full rounded-lg"
								disabled={isPending}
							>
								{t('Bekor qilish')}
							</Button>
						</CredenzaClose>
						<PermissionWrapper
							action={PermissionAction.UPDATE}
							type={PermissionType.LEAD_BOARD_LEAD}
						>
							<Button
								variant="outlined"
								type="button"
								className="w-full rounded-lg text-primary"
								onClick={(e) => {
									e.stopPropagation();
									setIsOpenModal(true);
								}}
								disabled={isPending}
							>
								{t("Talabalarga qo'shish")}
							</Button>
							<Button
								type="submit"
								className="w-full rounded-lg"
								disabled={!isValid || !isDirty}
								loading={isPending}
							>
								{t('Saqlash')}
							</Button>
						</PermissionWrapper>
					</div>
				</CredenzaFooter>
			</form>
			{isOpenModal && (
				<Form {...formStudent}>
					<EntAddToGroup
						title={t("Mijozni guruhga qo'shish")}
						isOpen={isOpenModal}
						onSubmit={formStudent.handleSubmit(createStudentFromLead)}
						setIsOpen={setIsOpenModal}
						requestStates={{
							isSuccess: createMutation?.isSuccess,
							isError: createMutation?.isError,
							isPending: createMutation?.isPending,
						}}
					/>
				</Form>
			)}
		</div>
	);
};

export default EntFormLayout;
