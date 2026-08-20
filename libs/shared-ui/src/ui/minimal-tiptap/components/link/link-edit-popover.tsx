import { Link2Icon } from 'lucide-react';
import * as React from 'react';
import { Button } from '../../../button';
import { Popover, PopoverContent, PopoverTrigger } from '../../../popover';
import { useEditorContext } from '../../context/editor-context';
import { LinkEditBlock } from './link-edit-block';

const LinkEditPopover = () => {
	const [open, setOpen] = React.useState(false);
	const { editor, readOnly } = useEditorContext();

	if (!editor) return null;

	const { from, to } = editor.state.selection;
	const text = editor.state.doc.textBetween(from, to, ' ');

	const onSetLink = React.useCallback(
		(url: string, text?: string, openInNewTab?: boolean) => {
			editor
				.chain()
				.focus()
				.extendMarkRange('link')
				.insertContent({
					type: 'text',
					text: text || url,
					marks: [
						{
							type: 'link',
							attrs: {
								href: url,
								target: openInNewTab ? '_blank' : '',
							},
						},
					],
				})
				.setLink({ href: url })
				.run();

			editor.commands.enter();
		},
		[editor],
	);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					aria-label="Insert link"
					aria-readonly={readOnly}
					disabled={readOnly}
					variant="ghost"
					size="icon"
				>
					<Link2Icon />
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-full min-w-80" align="start" side="bottom">
				<LinkEditBlock onSave={onSetLink} defaultText={text} />
			</PopoverContent>
		</Popover>
	);
};

export { LinkEditPopover };
