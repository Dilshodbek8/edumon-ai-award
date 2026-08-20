import {
	handleApiError,
	ListStatus,
	useKanbanControllerUpdateBoardList,
} from '@esm-front/shared';
import {
	cn,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import type { List } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { Archive, Ellipsis, FileEditIcon, Star } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

type Props = {
	readonly col: List;
	readonly onEditClick: () => void;
};

export default function ColumnActionsDropdown({
	col: { id, is_main, status },
	onEditClick,
}: Props) {
	const [dropdownOpen, setDropdownOpen] = useState(false);

	const { t } = useTranslation();
	const queryClient = useQueryClient();

	const { mutateAsync: updateBoardList, isPending } =
		useKanbanControllerUpdateBoardList();

	const handleSetMain = async () => {
		if (is_main) return;
		try {
			await updateBoardList({
				id,
				data: {
					is_main: true,
					status,
				},
			});
			await queryClient.invalidateQueries({ queryKey: ['kanban/board'] });
			toast.success(t('Asosiy ustun sifatida belgilandi'));
		} catch (err) {
			handleApiError(err);
		}
	};

	const handleArchive = async () => {
		if (is_main) {
			toast.warning(t('Ushbu ustun asosiy xisoblanadi'));
			return;
		}
		try {
			await updateBoardList({
				id,
				data: {
					is_main,
					status: ListStatus.ARCHIVED,
				},
			});
			await queryClient.invalidateQueries({ queryKey: ['kanban/board'] });
			await queryClient.invalidateQueries({ queryKey: ['archived-items'] });
			toast.success(t('Ustun arxivlandi'));
		} catch (err) {
			handleApiError(err);
		}
	};

	const handleEdit = (e: React.MouseEvent) => {
		e.stopPropagation();
		setDropdownOpen(false);
		setTimeout(() => {
			onEditClick();
		}, 150);
	};

	return (
		<DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
			<DropdownMenuTrigger asChild>
				<button
					type="button"
					className="rounded text-neutral-50 p-2 hover:bg-slate-800"
					aria-label="More actions"
				>
					<Ellipsis size={16} />
				</button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="bg-background text-foreground shadow-lg rounded-md min-w-44">
				<DropdownMenuLabel className="text-sm px-3 py-1 text-muted-foreground">
					{t('Amallar')}
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuGroup className="space-y-1">
					<DropdownMenuItem
						onClick={handleSetMain}
						disabled={isPending}
						className="flex items-center gap-x-3 px-5 py-2 text-sm hover:bg-accent hover:text-accent-foreground rounded-md transition"
					>
						<Star
							className={cn('size-4', is_main && 'fill-amber-300 stroke-amber-300')}
						/>
						<span>{t('Asosiy ustun')}</span>
						<DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
					</DropdownMenuItem>

					<DropdownMenuItem
						onClick={handleEdit}
						className="flex items-center gap-x-3 px-5 py-2 text-sm hover:bg-accent hover:text-accent-foreground rounded-md transition"
					>
						<FileEditIcon className="size-4" />
						<span>{t('Tahrirlash')}</span>
						<DropdownMenuShortcut>⇧⌘E</DropdownMenuShortcut>
					</DropdownMenuItem>

					<DropdownMenuItem
						onClick={handleArchive}
						disabled={isPending}
						className="flex items-center gap-x-3 px-5 py-2 text-sm text-destructive hover:bg-destructive/10 hover:text-destructive rounded-md transition"
					>
						<Archive className="size-4" />
						<span>{t('Arxivlash')}</span>
						<DropdownMenuShortcut>⇧⌘A</DropdownMenuShortcut>
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
