import {
	PermissionAction,
	PermissionType,
	useKanbanControllerGetBoards,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	DialogTrigger,
	DynamicBreadcrumbs,
	Form,
	FullScreenLoader,
	Pagination,
	Wrapper,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse, BoardType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import type React from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import PermissionWrapper from '../../components/permission-handler/permissionWrapper';
import useUserStore from '../../store/useUserDataStore';
import BoardDialog from './components/board-dialog';
import BoardForm from './components/board-form';
import BoardList from './components/board-items';
import { type CreateKanbanSchema, createKanbanSchema } from './schema';

const Kanban: React.FC = () => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { page, take } = usePagination();
	const [open, setOpen] = useState(false);
	const [selectedBackground, setSelectedBackground] = useState<string | null>(
		null,
	);

	const { search } = useLocation();

	const queryOptions = {
		page,
		take,
		branch_id: userData?.active_branch_id as string,
	};

	const { data, isLoading } = useKanbanControllerGetBoards<
		APIResponse<BoardType>
	>(queryOptions, {
		query: {
			enabled: !!userData?.active_branch_id,
			queryKey: ['boards', queryOptions, search],
		},
	});

	const form = useForm<CreateKanbanSchema>({
		resolver: zodResolver(createKanbanSchema(t)),
		mode: 'onChange',
	});

	const {
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setOpen(modalState);
			form.reset();
		},
	});

	if (isLoading) return <FullScreenLoader />;

	return (
		<Form {...form}>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[{ link: '/kanban', title: t('Kanban doskasi') }]}
				/>
			</div>
			<Wrapper>
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 my-3">
					<PermissionWrapper
						action={PermissionAction.CREATE}
						type={PermissionType.KANBAN_BOARD}
					>
						<BoardDialog
							open={open}
							onOpenChange={handleStateChange}
							dialogTrigger={
								<DialogTrigger
									asChild
									className="md:h-32 h-48 bg-background border-2 rounded-md hover:opacity-75"
								>
									<Button
										onClick={() => setOpen(true)}
										variant="outline"
										type="button"
										className="xl:text-xl lg:text-lg text-base"
									>
										{t("Yangi doska qo'shish")}
									</Button>
								</DialogTrigger>
							}
						>
							<BoardForm
								selectedBackground={selectedBackground}
								setSelectedBackground={setSelectedBackground}
								setOpen={setOpen}
							/>
						</BoardDialog>
					</PermissionWrapper>
					<BoardList boards={data?.data ?? []} />
				</div>
				{!data?.data?.length && (
					<p className="text-center text-muted-foreground py-8">
						{t("Hozircha doskalar yo'q. Yangi doska qo'shing!")}
					</p>
				)}
				<Pagination total={data?.meta?.total} />
			</Wrapper>
		</Form>
	);
};

export default Kanban;
