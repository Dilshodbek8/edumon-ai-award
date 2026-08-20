import { useOutsideAlerter } from '@esm-front/shared/hooks';
import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useLeadBoardControllerCreateLeadBoardList,
} from '@esm-front/shared';
import { Button, Input } from '@esm-front/shared-ui';
import type { LeadColumnType } from '@esm-front/shared/types';
import { ListTodo, X } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import PermissionWrapper from '../../../components/permission-handler/permissionWrapper';
import useUserStore from '../../../store/useUserDataStore';
import useLeadBoardData from './store/useLeadBoardData';

export default function AddNewList() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const inputRef = useRef<HTMLInputElement>(null);
	const boxRef = useRef<HTMLDivElement>(null);
	const [createList, setCreateList] = useState(false);
	const createMutation = useLeadBoardControllerCreateLeadBoardList();
	const { setColumns } = useLeadBoardData();

	useEffect(() => {
		if (createList && inputRef.current) {
			requestAnimationFrame(() => {
				inputRef.current?.focus();
			});
		}
	}, [createList]);

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		const value = inputRef.current?.value.trim();
		if (value) {
			handleAddNewList(value);
			if (inputRef.current) {
				inputRef.current.value = '';
			}
		}
	};

	function handleAddNewList(list: string) {
		const newColumn = {
			title: list,
			branch_id: userData?.active_branch_id as string,
		};

		createMutation.mutate(
			{ data: newColumn },
			{
				onSuccess: (res) => {
					const typedLeadboardResult = res as unknown as {
						data: LeadColumnType[];
					};
					setColumns(typedLeadboardResult?.data);
					toast.success(t("List muvaffaqiyatli qo'shildi"));
					// Force focus back after state updates
					requestAnimationFrame(() => {
						inputRef.current?.focus();
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	useOutsideAlerter({
		ref: boxRef,
		handler: () => {
			if (!createMutation.isPending) {
				setCreateList(false);
			}
		},
	});

	return (
		<PermissionWrapper
			action={PermissionAction.CREATE}
			type={PermissionType.LEAD_BOARD_LIST}
		>
			{createList ? (
				<div
					className="w-80 rounded-md bg-gray-100 p-2 text-md dark:bg-accent dark:text-white"
					ref={boxRef}
				>
					<form onSubmit={handleSubmit} className="w-full rounded p-[0.10rem] px-1">
						<Input
							ref={inputRef}
							type="text"
							name="title"
							className="flex h-auto w-full rounded-lg bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
							placeholder={t('Ustun nomini kiriting')}
							disabled={createMutation.isPending}
							autoFocus
						/>
						<div className="mt-2 flex gap-1">
							<Button
								type="submit"
								className="w-full justify-start shadow-none"
								loading={createMutation.isPending}
							>
								{t('Saqlash')}
							</Button>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								className="border hover:border-destructive w-8 h-8 dark:border-red-500 dark:hover:bg-destructive dark:hover:text-white"
								onClick={() => setCreateList(false)}
								disabled={createMutation.isPending}
							>
								<X width={20} height={20} color="red" />
							</Button>
						</div>
					</form>
				</div>
			) : (
				<div
					onClick={() => setCreateList(true)}
					className="!z-0 flex h-[133px] w-[330px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-gray-200 border-dashed bg-veil p-3 text-md dark:border-gray-600 dark:bg-accent dark:text-white"
				>
					<ListTodo width={30} height={30} />
					<h1 className="font-medium text-base">{t("Yangi ustun qo'shish")}</h1>
				</div>
			)}
		</PermissionWrapper>
	);
}
