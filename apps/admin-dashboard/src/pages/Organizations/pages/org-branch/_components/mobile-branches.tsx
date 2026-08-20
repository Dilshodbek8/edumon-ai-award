import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
	cn,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';

const BranchStatus = React.memo(({ is_active }: { is_active: boolean }) => {
	const { t } = useTranslation();
	return (
		<Badge
			className={cn(
				'text-sm',
				is_active
					? 'bg-green-600 hover:bg-green-500'
					: 'bg-red-600 hover:bg-red-500',
			)}
		>
			{is_active ? t('Faol') : t('Faol emas')}
		</Badge>
	);
});

interface Props {
	readonly data: TBranch[];
}

const MobileBranches = React.memo(({ data }: Props) => {
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();
	const { t } = useTranslation();

	return data?.map((element, index) => (
		<Card
			key={element.id}
			onClick={() => navigate(`/organizations/${id}/branch/${element?.id}`)}
			className="my-2 w-full"
		>
			<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
				<div className="flex items-center justify-between">
					<h2 className="font-normal text-sm">№ {index + 1}</h2>
				</div>
			</CardHeader>
			<CardContent className="p-2">
				<ul>
					<CardListSection
						content={
							<EllipsesText name={element?.name} side="bottom" align="start" />
						}
						label={t('Nomi')}
					/>
					<CardListSection
						content={<p>{formatDateLocal(element?.created_at)}</p>}
						label={t('Sana')}
					/>
					<CardListSection
						content={<BranchStatus is_active={element?.is_active} />}
						label={t('Holati')}
					/>
				</ul>
			</CardContent>
		</Card>
	));
});

export { BranchStatus, MobileBranches };
