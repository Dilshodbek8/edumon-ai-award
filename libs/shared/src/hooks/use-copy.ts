
import { MAIN_COPY_HOOK_DURATION } from '@esm-front/shared/variables';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export function useClipboard() {
	const [isCopied, setIsCopied] = useState(false);
	const { t } = useTranslation();

	useEffect(() => {
		if (isCopied) {
			setTimeout(() => {
				setIsCopied(false);
			}, MAIN_COPY_HOOK_DURATION);
		}
	}, [isCopied]);

	const copyToClipboard = useCallback(
		async (text: string, message = 'Text copied to clipboard!') => {
			if (navigator.clipboard && window.isSecureContext) {
				// Modern Clipboard API
				try {
					await navigator.clipboard.writeText(text);
					setIsCopied(true);
					toast.success(t(message));
				} catch (err) {
					console.error('Clipboard write error:', err);
					toast.error(t('Failed to copy text. Please try again.'));
					setIsCopied(false);
				}
			} else {
				// Fallback for browsers not supporting Clipboard API
				const textArea = document.createElement('textarea');
				textArea.value = text;
				textArea.style.position = 'fixed'; // Prevent scrolling to the bottom
				textArea.style.opacity = '0';
				document.body.appendChild(textArea);
				textArea.focus();
				textArea.select();

				try {
					const successful: boolean = document.execCommand('copy');
					if (successful) {
						setIsCopied(true);
					} else {
						throw new Error('execCommand failed');
					}
				} catch (err) {
					console.error('Fallback copy error:', err);
					toast.error('Failed to copy text. Please try again.');
					setIsCopied(false);
				} finally {
					document.body.removeChild(textArea);
				}
			}
		},
		[],
	);

	return { isCopied, copyToClipboard };
}
