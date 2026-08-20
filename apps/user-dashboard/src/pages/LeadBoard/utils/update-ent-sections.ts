import type { EntType, LeadColumnType } from '@esm-front/shared/types';

export default function updateLeadSections(
	columns: LeadColumnType[],
	data: EntType,
) {
	return columns?.map((column) => {
		return {
			...column,
			lead_sections: column.lead_sections.map((section) => {
				return {
					...section,
					leads: section.leads.map((lead) => {
						if (lead?.id === data?.id) {
							return data;
						}
						return lead;
					}),
				};
			}),
		};
	});
}
