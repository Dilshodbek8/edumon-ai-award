export type FinanceStatExpenditureTransactionTypes = {
	average_amount: number;
	transaction_count: number;
	type_id: number;
	type_name_en: string;
	type_name_uz: string;
	type_name_ru: string;
	total_amount: number;
	percentage: number;
	color: string;
	name: string;
	value: number;
};

export type FinnaceFunnelStage = {
	stage: string;
	count: number;
	conversion_rate: number;
	drop_off: number;
	drop_off_rate: number;
};
