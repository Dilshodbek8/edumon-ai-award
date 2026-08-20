import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../../lib/utils';
import { Button } from '../../../button';
import { Input } from '../../../input';
import { Label } from '../../../label';
import { Switch } from '../../../switch';

export interface LinkEditorProps extends React.HTMLAttributes<HTMLDivElement> {
	defaultUrl?: string;
	defaultText?: string;
	defaultIsNewTab?: boolean;
	onSave: (url: string, text?: string, isNewTab?: boolean) => void;
}

export const LinkEditBlock = React.forwardRef<HTMLDivElement, LinkEditorProps>(
	({ onSave, defaultIsNewTab, defaultUrl, defaultText, className }, ref) => {
		const formRef = React.useRef<HTMLDivElement>(null);
		const [url, setUrl] = React.useState(defaultUrl || '');
		const [text, setText] = React.useState(defaultText || '');
		const [isNewTab, setIsNewTab] = React.useState(defaultIsNewTab || false);
		const { t } = useTranslation();

		const handleSave = React.useCallback(
			(e: React.FormEvent) => {
				e.preventDefault();
				if (formRef.current) {
					const isValid = Array.from(
						formRef.current.querySelectorAll('input'),
					).every((input) => input.checkValidity());

					if (isValid) {
						onSave(url, text, isNewTab);
					} else {
						formRef.current.querySelectorAll('input').forEach((input) => {
							if (!input.checkValidity()) {
								input.reportValidity();
							}
						});
					}
				}
			},
			[onSave, url, text, isNewTab],
		);

		React.useImperativeHandle(ref, () => formRef.current as HTMLDivElement);

		return (
			<div ref={formRef}>
				<div className={cn('space-y-4', className)}>
					<div className="space-y-1">
						<Label>{t('Havola')}</Label>
						<Input
							type="url"
							required
							placeholder={t('Linkni kiriting')}
							value={url}
							onChange={(e) => setUrl(e.target.value)}
						/>
					</div>

					<div className="space-y-1">
						<Label>
							{t("Havola ko'rsatish matni")} ({t('majburiy emas')})
						</Label>
						<Input
							type="text"
							placeholder={t("Havola ko'rsatish matni")}
							value={text}
							onChange={(e) => setText(e.target.value)}
						/>
					</div>

					<div className="flex items-center space-x-2">
						<Label htmlFor="isNewTab">{t('Yangi varaqda oching')}</Label>
						<Switch id="isNewTab" checked={isNewTab} onCheckedChange={setIsNewTab} />
					</div>

					<div className="flex justify-end space-x-2">
						<Button type="button" onClick={handleSave}>
							{t('Saqlash')}
						</Button>
					</div>
				</div>
			</div>
		);
	},
);

LinkEditBlock.displayName = 'LinkEditBlock';

export default LinkEditBlock;
