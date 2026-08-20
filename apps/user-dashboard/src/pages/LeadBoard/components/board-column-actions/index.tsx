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
	PermissionAction,
	PermissionType,
	useLeadBoardControllerDeleteLeadBoardList,
	useLeadBoardControllerUpdateLeadBoardList,
} from '@esm-front/shared';
import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	DynamicTooltip,
	Input,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	useConfirm,
} from '@esm-front/shared-ui';
import type { LeadColumnType } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import {
	Check,
	EllipsisVertical,
	Minus,
	Pen,
	Plus,
	Trash2,
	X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import PermissionChecker from '../../../../components/permission-handler/permissionChecker';
import { queryClient } from '../../../../main';
import useLeadBoardData from '../store/useLeadBoardData';

interface Props {
	readonly column: LeadColumnType;
	readonly addForm: {
		addForm: boolean;
		setAddForm: Dispatch<SetStateAction<boolean>>;
	};
}

function ColumnHead({ addForm, column }: Props) {
	const { t } = useTranslation();
	const { setColumns } = useLeadBoardData();
	const confirm = useConfirm();

	const canUpdateList = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.LEAD_BOARD_LIST,
	});
	const canDeleteList = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.LEAD_BOARD_LIST,
	});
	const canCreateSection = PermissionChecker({
		action: PermissionAction.CREATE,
		type: PermissionType.LEAD_BOARD_SECTION,
	});

	const deleteMutation = useLeadBoardControllerDeleteLeadBoardList();
	const patchMutation = useLeadBoardControllerUpdateLeadBoardList();

	const [title, setTitle] = useState(column.title);
	const [isEditing, setIsEditing] = useState(false);

	const boxRef = useRef<HTMLInputElement>(null);
	const formRef = useRef<ElementRef<'form'>>(null);
	const inputRef = useRef<ElementRef<'input'>>(null);

	useEffect(() => {
		if (isEditing) {
			inputRef.current?.focus();
		}
	}, [isEditing]);

	const handleSubmit = (id: string) => {
		const inputValue = inputRef?.current?.value?.trim();

		if (!inputRef?.current || !inputValue) {
			toast.warning(t('Boʻsh ustun nomi kiritish mumkin emas'));
			return;
		}

		if (inputValue.length >= 100) {
			toast.warning(t('Ustun nomi 100 belgidan oshmasligi kerak'));
			return;
		}

		if (inputValue === title) {
			setIsEditing(false);
			return;
		}

		const previousTitle = title;

		patchMutation.mutate(
			{
				id,
				data: { title: inputValue },
			},
			{
				onSuccess: () => {
					toast.success(t('Ustun nomini muvaffaqiyatli almashtirildi'));
					queryClient.invalidateQueries({ queryKey: ['lead-board'] });
				},
				onError: () => {
					toast.warning(t("Ustun nomi o'zgartirib bo'lmaydi."));
					setTitle(previousTitle);
				},
			},
		);

		setTitle(inputValue);
		setIsEditing(false);
	};

	const handleDeleteColumn = (id: string) => {
		confirm({
			title: t('Haqiqatan ham bu ustunni oʻchirib tashlamoqchimisiz?'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: (res) => {
						toast.success(t('Ustun muvaffaqiyatli oʻchirildi'));
						const leadboardColumns = res as unknown as {
							data: Array<LeadColumnType>;
						};
						setColumns(leadboardColumns?.data);
					},
					onError: () => {
						toast.warning(
							t('Ustunni oʻchirib boʻlmadi. Ushbu ustunda bir nechta leadlar mavjud'),
						);
					},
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
			<div className="w-full bg-inherit p-0 font-medium" ref={boxRef}>
				<form
					ref={formRef}
					onSubmit={(e) => {
						e.preventDefault();
						handleSubmit(column.id);
					}}
					className="flex h-full w-full items-center justify-between gap-1"
				>
					<Input
						ref={inputRef}
						type="text"
						name="title"
						defaultValue={title}
						required
						min={1}
						max={100}
						maxLength={100}
						onBlur={onBlur}
					/>
					<Button
						type="submit"
						variant="outline"
						className="cursor-pointer rounded-lg border border-green-400 p-2 shadow-none hover:border-green-400 hover:bg-inherit hover:text-green-400"
					>
						<Check width={16} height={16} color="green" />
					</Button>
					<Button
						type="button"
						variant="outline"
						className="cursor-pointer rounded-lg border border-red-400 p-2 shadow-none hover:border-red-400 hover:bg-inherit hover:text-red-400"
						onClick={() => setIsEditing(false)}
					>
						<X width={16} height={16} color="red" />
					</Button>
				</form>
			</div>
		);
	}

	return (
		<div className="relative flex w-full items-center justify-between gap-2 ">
			<div
				onDoubleClick={canUpdateList ? () => setIsEditing(true) : undefined}
				className="flex w-full items-center justify-start"
			>
				{title.length >= 70 ? (
					<DynamicTooltip
						content={<p className="max-w-md">{title}</p>}
						side="bottom"
						withArrow
						align="center"
					>
						<p className="max-w-60 truncate font-medium text-gray-700 text-sm dark:text-gray-400">
							{title}
						</p>
					</DynamicTooltip>
				) : (
					<p className="font-medium text-gray-700 text-sm dark:text-gray-400">
						{title}
					</p>
				)}
			</div>

			<div className="flex items-center justify-between p-0">
				{canCreateSection && (
					<Tooltip>
						<TooltipTrigger
							title="Add new lead section"
							onClick={() => addForm.setAddForm((prev) => !prev)}
						>
							{addForm.addForm ? (
								<Minus width={16} height={16} />
							) : (
								<Plus width={16} height={16} />
							)}
						</TooltipTrigger>
						<TooltipContent>
							{addForm?.addForm ? t('Formani yopish') : t("Bo'lim qo'shish")}
						</TooltipContent>
					</Tooltip>
				)}
				{(canUpdateList || canDeleteList) && (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<EllipsisVertical className="cursor-pointer" size={ACTIONS_ICON_SIZE} />
						</DropdownMenuTrigger>
						<DropdownMenuContent className="flex flex-col gap-1.5 bg-background p-1 shadow">
							{canUpdateList && (
								<DropdownMenuItem
									className="flex cursor-pointer gap-2 p-2"
									onClick={() => setIsEditing(true)}
								>
									<Pen size={ACTIONS_ICON_SIZE} />
									{t('Tahrirlash')}
								</DropdownMenuItem>
							)}
							{canDeleteList && (
								<DropdownMenuItem
									onClick={() => handleDeleteColumn(column.id)}
									className="flex cursor-pointer gap-2 p-2 text-red-500"
								>
									<Trash2 size={ACTIONS_ICON_SIZE} />
									{t('Oʻchirish')}
								</DropdownMenuItem>
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				)}
			</div>
		</div>
	);
}

export default memo(ColumnHead);
