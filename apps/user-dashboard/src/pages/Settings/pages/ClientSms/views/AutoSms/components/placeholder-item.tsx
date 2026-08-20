import { GripVertical } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { smsPlaceholders } from '../../../constants';

const PlaceholderItem = ({ placeholder }: { placeholder: string }) => {
	const { t } = useTranslation();
	const smsPlaceholdersOptions = smsPlaceholders(t);
	const label = smsPlaceholdersOptions.find(
		(p) => p.value === placeholder,
	)?.label;

	const handleOnDrag = (e: React.DragEvent<HTMLDivElement>) => {
		e.dataTransfer?.setData('placeholder', placeholder);
	};

	return (
		<div
			draggable
			onDragStart={handleOnDrag}
			className="inline-flex cursor-grab items-center gap-1.5 rounded-full border border-border/60 bg-background/80 px-2.5 py-1 text-xs text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 active:cursor-grabbing"
			title={label}
		>
			<GripVertical className="h-3 w-3 text-muted-foreground" />
			<span className="font-medium tracking-tight text-primary">
				[{placeholder}]
			</span>
			<span className="text-muted-foreground">{label}</span>
		</div>
	);
};

export default PlaceholderItem;
