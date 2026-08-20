import { Button, cn } from '@esm-front/shared-ui';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import { useClipboard } from '@esm-front/shared/hooks';
import type { FormResponse } from '@esm-front/shared/types';
import {
	ArrowUpRight,
	Check,
	Copy,
	LinkIcon,
	PencilLine,
	SlidersHorizontal,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserData from '../../../../../store/useUserDataStore';
import { EditFormInfo } from './EditFormInfo';
import { ShareLinkModal } from './ShareLinksModal';

function FormLinkShare({
	type,
	form,
}: {
	type: DynamicFormTypeEnum;
	form: FormResponse;
}) {
	const { userData } = useUserData();
	const { shareURL } = form;
	const shareLink = `${window.location.origin}/submit/${shareURL}?activeBranchId=${userData?.active_branch_id}`;
	const navigate = useNavigate();
	const { t } = useTranslation();
	const { copyToClipboard, isCopied } = useClipboard();

	const handleCopy = () => {
		copyToClipboard(shareLink);
		toast.success(t('Copied'));
	};

	return (
		<div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
			{/* URL chip */}
			<div
				className={cn(
					'group flex min-w-0 flex-1 items-center gap-2 rounded-full',
					'border border-border bg-muted/30 py-1.5 pl-1.5 pr-2 lg:max-w-[640px]',
					'transition-colors hover:border-foreground/30',
				)}
			>
				<span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-background text-muted-foreground">
					<LinkIcon className="h-3.5 w-3.5" />
				</span>
				<span
					className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-foreground/80"
					title={shareLink}
				>
					{shareLink}
				</span>
				<button
					type="button"
					onClick={handleCopy}
					className={cn(
						'inline-flex h-7 w-7 flex-none items-center justify-center rounded-full',
						'text-muted-foreground hover:bg-background hover:text-foreground transition-colors',
					)}
					aria-label={t('Nusxalash')}
				>
					{isCopied ? (
						<Check className="h-3.5 w-3.5 text-emerald-500" />
					) : (
						<Copy className="h-3.5 w-3.5" />
					)}
				</button>
				<a
					href={shareLink}
					target="_blank"
					rel="noreferrer"
					className={cn(
						'inline-flex h-7 items-center gap-1 rounded-full px-3',
						'bg-foreground text-[10.5px] font-mono uppercase tracking-[0.18em] text-background',
						'hover:bg-foreground/90 transition-colors',
					)}
				>
					<span>{t('Ochish')}</span>
					<ArrowUpRight className="h-3 w-3" />
				</a>
			</div>

			{/* secondary actions */}
			<div className="flex items-center gap-2">
				<ShareLinkModal shareURL={shareLink} />
				{type === DynamicFormTypeEnum.LEAD_CUSTOM && (
					<>
						<Button
							size="md"
							variant="outline"
							className="h-9 gap-2 rounded-full border-border/80 text-[12px]"
							onClick={() => navigate(`/dynamic-page-form/builder/${form.id}`)}
						>
							<SlidersHorizontal className="h-3.5 w-3.5" />
							<span>{t('Maydonlar')}</span>
						</Button>
						<EditFormInfo
							result={form as FormResponse}
							trigger={
								<Button
									size="md"
									variant="outline"
									className="h-9 gap-2 rounded-full border-border/80 text-[12px]"
								>
									<PencilLine className="h-3.5 w-3.5" />
									<span>{t('Tahrirlash')}</span>
								</Button>
							}
						/>
					</>
				)}
			</div>
		</div>
	);
}

export default FormLinkShare;
