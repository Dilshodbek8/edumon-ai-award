import { create } from 'zustand';

export type ResetCodeChannel = 'telegram' | 'sms';

type PasswordResetStoreProps = {
	phone: string | null;
	channel: ResetCodeChannel | null;
	resetToken: string | null;
	tokenExpiresAt: number | null;
	cooldownUntil: number | null;
	setPhone: (phone: string, channel: ResetCodeChannel) => void;
	setResetToken: (token: string, expiresInSeconds: number) => void;
	setCooldown: (seconds: number) => void;
	isTokenValid: () => boolean;
	clear: () => void;
};

const usePasswordResetStore = create<PasswordResetStoreProps>((set, get) => ({
	phone: null,
	channel: null,
	resetToken: null,
	tokenExpiresAt: null,
	cooldownUntil: null,

	setPhone: (phone, channel) => {
		set({
			phone,
			channel,
			cooldownUntil: Date.now() + 60_000,
		});
	},

	setResetToken: (token, expiresInSeconds) => {
		set({
			resetToken: token,
			tokenExpiresAt: Date.now() + expiresInSeconds * 1000,
		});
	},

	setCooldown: (seconds) => {
		set({ cooldownUntil: Date.now() + seconds * 1000 });
	},

	isTokenValid: () => {
		const { resetToken, tokenExpiresAt } = get();
		return Boolean(resetToken && tokenExpiresAt && tokenExpiresAt > Date.now());
	},

	clear: () => {
		set({
			phone: null,
			channel: null,
			resetToken: null,
			tokenExpiresAt: null,
			cooldownUntil: null,
		});
	},
}));

export default usePasswordResetStore;
