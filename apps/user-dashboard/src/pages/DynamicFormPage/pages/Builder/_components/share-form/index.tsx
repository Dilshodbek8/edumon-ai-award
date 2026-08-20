import { useClipboard } from '@esm-front/shared/hooks';
import {
	Button,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	Input,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	cn,
	getSocials,
} from '@esm-front/shared-ui';
import type { FormResponse } from '@esm-front/shared/types';
import { CopyIcon, Share2 } from 'lucide-react';
import { type FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
interface ShareLinkModalProps {
	shareURL: string;
	form: FormResponse;
}
export const ShareLinkModal: FC<ShareLinkModalProps> = ({
	shareURL,
	form: result,
}) => {
	const [open, setOpen] = useState(false);

	const { copyToClipboard, isCopied } = useClipboard();

	const { t } = useTranslation();

	const navigate = useNavigate();

	const socials = getSocials(shareURL);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<Tooltip>
				<TooltipTrigger asChild>
					<Button onClick={() => setOpen(true)} variant="ghost" size="icon">
						<Share2 className="h-4 w-4" />
						<span className="sr-only">Share</span>
					</Button>
				</TooltipTrigger>
				<TooltipContent>{t('Ushbu havolani ulashing')}</TooltipContent>
			</Tooltip>

			<DialogContent className="sm:max-w-500">
				<DialogHeader>
					<DialogTitle>{t('Ushbu havolani ulashing')}</DialogTitle>
					<DialogDescription>
						{t(
							'Quyidagi havoladan nusxa oling va uni sevimli ijtimoiy media platformalaringizga ulashing',
						)}
					</DialogDescription>
				</DialogHeader>
				<div className="grid gap-4 py-4">
					<div className="flex items-center space-x-2">
						<Input value={shareURL} readOnly className="flex-1" />
						<Button
							onClick={() => {
								copyToClipboard(shareURL);
								if (isCopied) {
									toast.success(t('Copied'));
								}
							}}
							variant="ghost"
							size="icon"
							aria-label="Copy link"
							title="Copy link"
						>
							<CopyIcon className="h-4 w-4" />
						</Button>
					</div>

					<Button
						variant="outline"
						full
						onClick={() => {
							navigate(`/dynamic-page-form/forms/${result?.id}`);
						}}
					>
						{t('Hisobot')}
					</Button>
				</div>
				<div className="grid w-full grid-cols-3 items-center gap-2 rounded-md bg-slate-200 p-2 lg:grid-cols-4 dark:bg-slate-800">
					{socials?.map((social) => {
						return (
							<button
								type="button"
								key={social.name}
								onClick={() => {
									window.open(social.addToYourSocialProfileLink, '_blank');
								}}
								className="w-full cursor-pointer rounded-lg bg-slate-50 p-2 text-center hover:bg-slate-100 dark:bg-slate-600"
							>
								<social.icon
									color={social.backgroundColor}
									className={cn('mx-auto h-6 w-6')}
								/>
								<span className="py-2 text-muted-foreground text-sm">
									{social.name}
								</span>
							</button>
						);
					})}
				</div>
			</DialogContent>
		</Dialog>
	);
};
