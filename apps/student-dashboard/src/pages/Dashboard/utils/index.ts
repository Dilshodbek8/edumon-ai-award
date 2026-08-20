import type { StudentActivenessItemDto } from '@esm-front/shared';
import { mainDateFormatPrefix } from '@esm-front/shared/utils';
import { format, parse } from 'date-fns';

export function updateFormatedDate({
	initialData,
	dbData,
}: {
	initialData: {
		month: string;
		desktop: number;
	}[];
	dbData: StudentActivenessItemDto[];
}) {
	const updatedData = initialData.map((entry) => {
		const matchingDbEntry = dbData?.find((data) => {
			const date = parse(data.formatted_date, mainDateFormatPrefix, new Date());
			const monthName = format(date, 'MMMM');
			return entry.month === monthName;
		});

		if (matchingDbEntry) {
			return {
				...entry,
				desktop: matchingDbEntry.score_for_activeness,
			};
		}

		return entry;
	});

	return { updatedData };
}
