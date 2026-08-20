import {
	type Dispatch,
	type ElementRef,
	type SetStateAction,
	memo,
	useEffect,
	useRef,
	useState,
} from 'react';

import { useOutsideAlerter } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useLeadBoardControllerDeleteLeadBoardSection,
	useLeadBoardControllerUpdateLeadBoardSection,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	DynamicTooltip,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	useConfirm,
} from '@esm-front/shared-ui';
import type { LeadColumnType, SectionType } from '@esm-front/shared/types';
import { PermissionAction, PermissionType } from '@esm-front/shared/enum';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import PermissionChecker from '../../../../../../components/permission-handler/permissionChecker';
import {
	Check,
	EllipsisVertical,
	LockKeyhole,
	LockKeyholeOpen,
	LucideUsers2,
	Minus,
	Pen,
	Plus,
	Trash2,
	X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';
import useUserStore from '../../../../../../store/useUserDataStore';
import useLeadBoardData from '../../../store/useLeadBoardData';

interface Props {
	readonly section: SectionType;
	readonly addForm: {
		readonly addForm: boolean;
		readonly setAddForm: Dispatch<SetStateAction<boolean>>;
	};
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
}

export default memo(function SectionHead({
	section,
	addForm: { setAddForm, addForm },
	setIsOpen,
}: Props) {
	const isLocked = section?.is_locked;

	const { t } = useTranslation();
	const [title, setTitle] = useState(section.title);
	const deleteMutation = useLeadBoardControllerDeleteLeadBoardSection();
	const confirm = useConfirm();
	const [isEditing, setIsEditing] = useState(false);
	const boxRef = useRef<HTMLInputElement>(null);
	const formRef = useRef<ElementRef<'form'>>(null);
	const updateSectionTitle = useLeadBoardControllerUpdateLeadBoardSection();
	const inputRef = useRef<ElementRef<'input'>>(null);
	const formTopRef = useRef<HTMLDivElement>(null);
	const { setColumns } = useLeadBoardData();
	const { userData } = useUserStore();
	const canCreate = PermissionChecker({
		action: PermissionAction.CREATE,
		type: PermissionType.LEAD_BOARD_LEAD,
	});
	const canUpdateSection = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.LEAD_BOARD_SECTION,
	});
	const canDeleteSection = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.LEAD_BOARD_SECTION,
	});

	useEffect(() => {
		if (isEditing) inputRef.current?.focus();
	}, [isEditing]);

	const handleSubmit = () => {
		if (!inputRef.current) {
			setIsEditing(false);
			return;
		}

		const newTitle = inputRef.current.value.trim();
		const { id, is_locked } = section;
		const branchId = userData?.active_branch_id;

		if (!newTitle) {
			setIsEditing(false);
			return;
		}

		if (newTitle === section.title) {
			setIsEditing(false);
			return;
		}

		const previousTitle = title;
		setTitle(newTitle);

		updateSectionTitle.mutate(
			{
				id,
				data: {
					title: newTitle,
					is_locked,
					branch_id: branchId!,
				},
			},
			{
				onSuccess: (res) => {
					const columns = res as unknown as { data: Array<LeadColumnType> };
					setColumns(columns?.data);
					toast.success(t("Bo'lim nomi muvaffaqiyatli o'zgartirildi"));
				},
				onError: (err) => {
					toast.warning(t("Bo'lim nomi o'zgartirib bo'lmaydi."));
					setTitle(previousTitle);
					handleApiError(err);
				},
			},
		);

		setIsEditing(false);
	};

	const lockedSection = () => {
		updateSectionTitle.mutate(
			{
				id: section.id,
				data: {
					title: section.title,
					is_locked: !section.is_locked,
					branch_id: userData?.active_branch_id as string,
				},
			},
			{
				onSuccess: (res) => {
					const columns = res as unknown as { data: Array<LeadColumnType> };
					setColumns(columns?.data);
				},
				onError: (err) => {
					handleApiError(err);
				},
			},
		);
	};

	const handleDeleteSection = (id: string) => {
		confirm({
			title: t('Haqiqatan ham bu boʻlimni oʻchirib tashlamoqchimisiz?'),
			body: t("Ushbu amalni ortga qaytarib bo'lmaydi."),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutateAsync(
				{ id },
				{
					onSuccess: (res) => {
						toast.success(t("Bo'lim muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({ queryKey: ['lead-board'] });
						const columns = res as unknown as { data: Array<LeadColumnType> };
						setColumns(columns?.data);
					},
					onError: (error) => handleApiError(error),
				},
			);
		});
	};

	const onBlur = () => {
		formRef.current?.requestSubmit();
	};

	useOutsideAlerter({ ref: boxRef, handler: onBlur });

	if (isEditing) {
		return (
			<div
				className="sticky top-0 z-40 w-full bg-inherit py-2 font-medium"
				ref={boxRef}
			>
				<form
					ref={formRef}
					onSubmit={(e) => {
						e.preventDefault();
						handleSubmit();
					}}
					className="flex h-full w-full items-center justify-between gap-1"
				>
					<input
						ref={inputRef}
						type="text"
						name="title"
						defaultValue={title}
						className="!outline-none h-full w-full rounded border-none bg-inherit px-1.5 py-1 ring-1 ring-primary"
						onBlur={onBlur}
					/>
					<Button
						type="submit"
						className="!bg-transparent h-full w-[40px] cursor-pointer p-[2px] shadow-none hover:bg-inherit "
					>
						<Check color="#079455" />
					</Button>
					<Button
						type="button"
						className="!bg-transparent h-full w-[40px] cursor-pointer p-[2px] shadow-none hover:bg-inherit"
						onClick={() => setIsEditing(false)}
					>
						<X color="red" />
					</Button>
				</form>
			</div>
		);
	}

	let unassignedCount = 0;
	section.leads.forEach((obj) => {
		if (obj.manager_id === null) {
			unassignedCount++;
		} else {
			return;
		}
	});

	const handleAddLead = () => {
		if (isLocked) {
			toast.warning(t('Bu section ochiq emas'));
			return;
		}

		setAddForm((prev) => !prev);
		formTopRef.current?.scrollIntoView({ behavior: 'smooth' });
	};

	return (
		<div className="t-[53px] sticky z-10 flex items-center justify-between bg-inherit py-2">
			<div className="flex w-48 justify-between gap-2">
				{title.length >= 19 ? (
					<DynamicTooltip
						content={<p className="max-w-md">{title}</p>}
						side="bottom"
						withArrow
						className="max-w-xs"
						align="center"
					>
						<p className="truncate font-medium text-sm">{title}</p>
					</DynamicTooltip>
				) : (
					<p className="font-medium text-sm">{title}</p>
				)}

				<div className="flex gap-1.5">
					<Tooltip>
						<TooltipTrigger>
							<Badge
								variant="outline"
								className="flex h-max w-max items-center justify-center bg-lavender text-primary"
							>
								{section?._count?.unassignedLeadCount}
							</Badge>
						</TooltipTrigger>
						<TooltipContent>{t('Biriktirilmaganlar soni')}</TooltipContent>
					</Tooltip>
					<Tooltip>
						<TooltipTrigger>
							<Badge
								variant="outline"
								className="flex h-max w-max items-center justify-center"
							>
								{section?._count?.leads}
							</Badge>
						</TooltipTrigger>
						<TooltipContent>{t('Leadlar soni')}</TooltipContent>
					</Tooltip>
				</div>
			</div>
			<div className="flex items-center justify-center gap-1">
				{!isLocked && canCreate && (
					<Tooltip>
						<TooltipTrigger onClick={handleAddLead}>
							{addForm ? (
								<Minus width={16} height={16} />
							) : (
								<Plus width={16} height={16} />
							)}
						</TooltipTrigger>
						<TooltipContent>
							{addForm ? t('Formani yopish') : t("Yangi mijoz qo'shish")}
						</TooltipContent>
					</Tooltip>
				)}

				{canUpdateSection && (
					<Tooltip>
						<TooltipTrigger
							onClick={() => {
								if (addForm) setAddForm((prev) => !prev);
								lockedSection();
							}}
						>
							{isLocked ? (
								<LockKeyhole width={16} height={16} />
							) : (
								<LockKeyholeOpen width={16} height={16} />
							)}
						</TooltipTrigger>
						<TooltipContent>
							{isLocked ? t("Bo'limni ochib qo'yish") : t("Bo'limni yopib qo'yish")}
						</TooltipContent>
					</Tooltip>
				)}

				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<EllipsisVertical size={ACTIONS_ICON_SIZE} />
					</DropdownMenuTrigger>
					<DropdownMenuContent className="flex flex-col gap-1.5 bg-background p-1 shadow">
						{canUpdateSection && (
							<DropdownMenuItem
								className="flex cursor-pointer gap-2 p-2"
								onClick={() => setIsEditing(true)}
							>
								<Pen size={ACTIONS_ICON_SIZE} />
								{t('Tahrirlash')}
							</DropdownMenuItem>
						)}
						<DropdownMenuItem
							className="flex cursor-pointer gap-2 p-2"
							onClick={() => {
								if (section?._count?.leads > 0) setIsOpen(true);
								else toast.warning(t("Bu bo'limda leadlar mavjud emas"));
							}}
						>
							<LucideUsers2 size={ACTIONS_ICON_SIZE} />
							{t("Guruhga qo'shish")}
						</DropdownMenuItem>
						{canDeleteSection && (
							<DropdownMenuItem
								onClick={() => handleDeleteSection(section.id)}
								className="flex cursor-pointer gap-2 p-2 text-red-500"
							>
								<Trash2 size={ACTIONS_ICON_SIZE} />
								{t('Oʻchirish')}
							</DropdownMenuItem>
						)}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</div>
	);
});
