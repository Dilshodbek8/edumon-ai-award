import type { SmsIntegration } from '@esm-front/shared/types';
import { create } from 'zustand';

type ESKIZSmsIntegrationStore = {
	integrations: Array<SmsIntegration> | null;
	setIntegrations: (integrations: Array<SmsIntegration>) => void;
};

export const useSmsIntegrationStore = create<ESKIZSmsIntegrationStore>(
	(set) => ({
		integrations: null,
		setIntegrations: (integrations) => set({ integrations }),
	}),
);
