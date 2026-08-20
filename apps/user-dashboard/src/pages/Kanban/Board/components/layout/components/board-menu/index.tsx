import { Button } from '@esm-front/shared-ui';
import { ChevronLeft, X } from 'lucide-react';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import BoardMenuActionsList from './components/board-actions';

type Props = {
	setIsBoardMenuVisible: Dispatch<SetStateAction<boolean>>;
	isBoardMenuVisible: boolean;
};

export type TBoardMenuActions = {
	title: string;
	id: 'bg-img' | 'menu' | 'archive';
};

export default function BoardMenu({
	isBoardMenuVisible,
	setIsBoardMenuVisible,
}: Props) {
	const { t } = useTranslation();

	const [idActionMenu, setIdActionMenu] = useState<TBoardMenuActions>({
		title: t('Menu'),
		id: 'menu',
	});

	const isSubMenu = idActionMenu.id !== 'menu';

	const handleClose = () => {
		setIsBoardMenuVisible(false);
		if (isSubMenu) {
			resetToMainMenu();
		}
	};

	const resetToMainMenu = () => {
		setIdActionMenu({ title: t('Menu'), id: 'menu' });
	};

	return (
		<div
			className={`fixed md:relative inset-y-0 right-0 z-50 h-full bg-background overflow-hidden border-t md:border-t-0 border-border transition-all duration-300 ease-in-out ${
				isBoardMenuVisible
					? 'w-full md:w-[330px] translate-x-0 shadow-xl md:shadow-none'
					: 'w-0 md:w-[0px] translate-x-11/12 md:translate-x-0 border-transparent'
			}`}
		>
			{isBoardMenuVisible && (
				<div
					className="md:hidden fixed inset-0 bg-black/50 z-40"
					onClick={handleClose}
				/>
			)}

			<div className="relative z-50 h-full flex flex-col bg-background">
				<div className="flex items-center justify-between border-b px-4 py-3 bg-background">
					{isSubMenu ? (
						<Button
							variant="ghost"
							size="icon"
							className="mr-2"
							onClick={resetToMainMenu}
						>
							<ChevronLeft className="w-5 h-5" />
						</Button>
					) : (
						<div className="w-10" />
					)}

					<h2 className="flex-1 text-center text-sm font-semibold text-foreground">
						{t(idActionMenu.title)}
					</h2>

					<Button variant="ghost" size="icon" onClick={handleClose} className="ml-2">
						<X className="w-5 h-5" />
					</Button>
				</div>

				<div className="flex-1 overflow-y-auto">
					<BoardMenuActionsList
						idActionMenu={idActionMenu}
						setIdActionMenu={setIdActionMenu}
					/>
				</div>
			</div>
		</div>
	);
}
