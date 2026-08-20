import { usePagination } from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { EntType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { t } from 'i18next';
import { MinusIcon } from 'lucide-react';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { ConversionStatusBadge } from './conversion-status-badge';
import UnArchiveLead from './unarchive-lead';

interface Props {
	readonly resource: EntType[];
}

export function MobileArchivedCard({ resource }: Props) {
	const { page, take } = usePagination();

	return resource?.map((archivedElement, index) => {
		return (
			<Card key={archivedElement.id} className="my-2 w-full">
				<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
					<div className="flex items-center justify-between">
						<h2 className="font-normal text-sm">
							№
							{calculatePaginatedRowIndex({
								page,
								take,
								rowIndex: index,
							})}
						</h2>
						{/* Converted leads are students now — backend rejects unarchiving them. */}
						{archivedElement?.conversion_status !== 'CONVERTED' && (
							<UnArchiveLead lead={archivedElement} />
						)}
					</div>
				</CardHeader>
				<CardContent className="p-2">
					<ul>
						<CardListSection
							content={
								<EllipsesText
									side="bottom"
									align="center"
									name={`${archivedElement?.name} ${archivedElement?.surname}`}
								/>
							}
							label={t('FIO')}
						/>
						<CardListSection
							content={
								<EllipsesText
									side="bottom"
									className="max-w-72"
									align="center"
									name={formatDateLocal(archivedElement?.created_at)}
								/>
							}
							label={t('Sana')}
						/>
						<CardListSection
							content={formatPhoneNumberIntl(archivedElement?.phone_number)}
							label={t('Tel')}
						/>
						<CardListSection
							content={
								archivedElement?.email ? <p>{archivedElement?.email}</p> : <MinusIcon />
							}
							label={t('Email')}
						/>
						<CardListSection
							content={
								<EllipsesText
									side="bottom"
									align="center"
									name={`${archivedElement?.deleted_by?.first_name} ${archivedElement?.deleted_by?.last_name}`}
								/>
							}
							label={t('Tomonidan arxivlangan')}
						/>
						<CardListSection
							content={<ConversionStatusBadge lead={archivedElement} />}
							label={t('Holati')}
						/>
					</ul>
				</CardContent>
			</Card>
		);
	});
}
