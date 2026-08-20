import { useClipboard } from '@esm-front/shared/hooks';
import {
	CheckIcon,
	ClipboardIcon,
	ExternalLinkIcon,
	PencilRuler,
	Unlink2,
} from 'lucide-react';
import * as React from 'react';
import { Button } from '../../../button';
import { Separator } from '../../../seperator';

interface LinkPopoverBlockProps {
	url: string;
	onClear: () => void;
	readOnly?: boolean;
	onEdit: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const LinkPopoverBlock: React.FC<LinkPopoverBlockProps> = ({
	url,
	onClear,
	readOnly,
	onEdit,
}) => {
	const { copyToClipboard, isCopied } = useClipboard();

	const handleOpenLink = React.useCallback(() => {
		window.open(url, '_blank', 'noopener,noreferrer');
	}, [url]);

	return (
		<div className="flex h-10 overflow-hidden rounded bg-background p-2 shadow-lg">
			<div className="inline-flex items-center gap-1">
				<Button
					variant="ghost"
					onClick={onEdit}
					disabled={readOnly}
					size="icon"
					type="button"
					className="w-auto px-2"
				>
					<PencilRuler className="size-4" />
				</Button>
				<Separator orientation="vertical" />
				<Button
					variant="ghost"
					type="button"
					aria-readonly={readOnly}
					onClick={handleOpenLink}
					disabled={readOnly}
					size="icon"
					className="w-auto px-2"
				>
					<ExternalLinkIcon className="size-4" />
				</Button>
				<Separator orientation="vertical" />
				<Button
					type="button"
					variant="ghost"
					aria-readonly={readOnly}
					onClick={onClear}
					disabled={readOnly}
					size="icon"
				>
					<Unlink2 className="size-4" />
				</Button>
				<Separator orientation="vertical" />
				<Button
					type="button"
					onClick={() => copyToClipboard(url)}
					aria-label="Copy link"
					aria-readonly={readOnly}
					disabled={readOnly}
					variant="ghost"
					size="icon"
				>
					{isCopied ? (
						<CheckIcon className="size-4" />
					) : (
						<ClipboardIcon className="size-4" />
					)}
				</Button>
			</div>
		</div>
	);
};
