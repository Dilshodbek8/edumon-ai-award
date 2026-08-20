// Minimal fetch-based Server-Sent Events reader.
//
// The browser-native EventSource cannot set request headers, so we read the
// SSE response with `fetch` + a ReadableStream instead. That lets us send the
// existing `Authorization: Bearer` token — no token in the URL, no cookie
// migration, and no extra dependency. Returns an abort function for cleanup.

export interface SseStreamHandlers<T> {
	onMessage: (data: T) => void;
	onOpen?: () => void;
	onError?: (error: unknown) => void;
}

export function streamSse<T>(
	url: string,
	token: string | null,
	handlers: SseStreamHandlers<T>,
): () => void {
	const controller = new AbortController();

	void (async () => {
		try {
			const response = await fetch(url, {
				method: 'GET',
				headers: {
					Accept: 'text/event-stream',
					...(token ? { Authorization: `Bearer ${token}` } : {}),
				},
				signal: controller.signal,
			});

			if (!response.ok || !response.body) {
				handlers.onError?.(new Error(`SSE request failed: ${response.status}`));
				return;
			}

			handlers.onOpen?.();

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let buffer = '';

			for (;;) {
				const { value, done } = await reader.read();
				if (done) break;

				// Strip CR so `\n` and `\r\n` framing parse identically.
				buffer += decoder.decode(value, { stream: true }).replace(/\r/g, '');

				// SSE events are separated by a blank line.
				let separatorIndex = buffer.indexOf('\n\n');
				while (separatorIndex !== -1) {
					const rawEvent = buffer.slice(0, separatorIndex);
					buffer = buffer.slice(separatorIndex + 2);

					const dataPayload = rawEvent
						.split('\n')
						.filter((line) => line.startsWith('data:'))
						.map((line) => line.slice('data:'.length).trimStart())
						.join('\n');

					if (dataPayload) {
						try {
							handlers.onMessage(JSON.parse(dataPayload) as T);
						} catch {
							// ignore non-JSON frames (heartbeats, id-only, comments)
						}
					}

					separatorIndex = buffer.indexOf('\n\n');
				}
			}
		} catch (error) {
			if (!controller.signal.aborted) {
				handlers.onError?.(error);
			}
		}
	})();

	return () => controller.abort();
}
