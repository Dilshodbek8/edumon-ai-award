import { Tooltip, TooltipContent, TooltipTrigger } from '@esm-front/shared-ui';
import type { List } from '@esm-front/shared/types';
import { Star } from 'lucide-react';
import {
	type Dispatch,
	type SetStateAction,
	useEffect,
	useRef,
	useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import ColumnActionsDropdown from './column-actions-dropdown';
import EditModeColumn from './update-column';

type Props = {
	readonly columnEntries: List;
	editMode: boolean;
	setEditMode: Dispatch<SetStateAction<boolean>>;
};

function ColumnHeader({ columnEntries, editMode, setEditMode }: Props) {
	const { t } = useTranslation();
	const editInputRef = useRef<HTMLTextAreaElement>(null);
	const [forceRemount, setForceRemount] = useState(0);

	const handleEditClick = () => {
		setEditMode(true);
		setForceRemount((prev) => prev + 1);
	};

	useEffect(() => {
		if (editMode && editInputRef.current) {
			const timer = setTimeout(() => {
				editInputRef.current?.focus();
			}, 100);
			return () => clearTimeout(timer);
		}
	}, [editMode, forceRemount]);

	return (
		<div className="group/column flex gap-1 justify-between items-start w-full">
			{columnEntries.is_main && (
				<div>
					<Tooltip>
						<TooltipTrigger>
							<Star
								className={
									'w-4 h-4 hover:fill-amber-300 hover:stroke-amber-300 fill-amber-300 stroke-amber-300'
								}
							/>
						</TooltipTrigger>
						<TooltipContent>
							<p>{t('Asosiy ustun')}</p>
						</TooltipContent>
					</Tooltip>
				</div>
			)}
			{editMode ? (
				<EditModeColumn
					ref={editInputRef}
					column={columnEntries}
					setEditMode={setEditMode}
					editMode={editMode}
					key={`update-column-title-${columnEntries.id}`}
				/>
			) : (
				<h2
					onDoubleClick={() => setEditMode(true)}
					className="text-sm font-semibold w-56 pl-1 break-words border border-transparent text-gray-100"
				>
					{columnEntries.title}
				</h2>
			)}
			<div className="flex shrink-0 opacity-0 group-hover/column:opacity-100 transition-opacity duration-200">
				<ColumnActionsDropdown col={columnEntries} onEditClick={handleEditClick} />
			</div>
		</div>
	);
}

export default ColumnHeader;
