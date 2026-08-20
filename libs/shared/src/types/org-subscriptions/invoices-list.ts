export type TOrgSubsInvoiceList = {
	id: string;
	amount: number;
	created_at: string;
	updated_at: string;
	status: string;
	invoice_number: string;
	currency_id: string;
	dueDate: string;
	paidAt: string;
	subscription_id: string;
	organization_id: string;
	pending_change_id: string;
	addon_id: string;
	addon_quantity: number;
	expires_at: string;
	payment_link: string;
	subscription_addon_id: string;
};
