import { useLeadBoardControllerGetSingleLeadHistroy } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	DataTable,
	Form,
	type OptionType,
	Pagination,
} from '@esm-front/shared-ui';
import type { APIResponseObject } from '@esm-front/shared/types';
import type { EntHistoryType, EntType, TCourse } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FC } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { EntHistoryColumns } from './_components/ent-history-cols';
import EntHistorHeader from './_components/ent-history-header';
import EntHistoryMobile from './_components/ent-history-mobile';
import {
	entHistorySchema,
	type EntHistorySchemaType,
} from './_schema/ent-history-schema';

type Props = {
	lead: EntType;
	courses: TCourse[];
	genderOptions: OptionType[];
};

const EntHistory: FC<Props> = ({ lead, courses, genderOptions }) => {
	const { page, take } = usePagination();

	const { t } = useTranslation();

	const form = useForm<EntHistorySchemaType>({
		resolver: zodResolver(entHistorySchema(t)),
		mode: 'onChange',
	});

	const { date } = useWatch<EntHistorySchemaType>({
		control: form.control,
	});

	const leadHistoryQueryParams = {
		page,
		take,
		from_date: date?.from_date?.toISOString(),
		to_date: date?.to_date?.toISOString(),
	};

	//Query
	const { data, isLoading } = useLeadBoardControllerGetSingleLeadHistroy<
		APIResponseObject<{
			history: EntHistoryType[];
			lastLeadVersion: EntHistoryType;
		}>
	>(lead.id, leadHistoryQueryParams, {
		query: {
			enabled: !!lead?.id,
			queryKey: ['lead-history', leadHistoryQueryParams],
		},
	});

	const total = data?.meta?.total || 0;
	const lastLeadVersion = data?.data?.lastLeadVersion;
	const history = data?.data?.history || [];

	const combinedHistory = lastLeadVersion
		? [lastLeadVersion, ...history]
		: history;

	const columns = EntHistoryColumns({
		courses,
		data: combinedHistory,
		genderOptions,
	});

	return (
		<div className="max-h-[calc(100vh-200px)] overflow-y-auto px-4">
			<Form {...form}>
				<EntHistorHeader total={total} />
				<DataTable
					responsiveComponent={
						<EntHistoryMobile
							genderOptions={genderOptions}
							courses={courses}
							history={combinedHistory}
						/>
					}
					columns={columns}
					data={combinedHistory}
					isLoading={isLoading}
				/>
				<div className="mt-4">
					<Pagination total={total} />
				</div>
			</Form>
		</div>
	);
};

export default EntHistory;
