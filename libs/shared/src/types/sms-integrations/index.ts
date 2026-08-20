export type SmsIntegration = {
	branches: string[];
	provider: string;
	email: string;
	id: string;
	created_at: string;
	password: string;
};

export type TEskizTemplateList = {
	id: number;
	template: string;
	original_text: string;
	status: string;
};

export type TEskizTemplatesListResult = {
	templates: {
		success: boolean;
		result: TEskizTemplateList[];
	};
};
