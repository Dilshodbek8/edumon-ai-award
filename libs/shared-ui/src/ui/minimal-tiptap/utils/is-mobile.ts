type HttpHeaderValue = string | string[] | undefined;

interface HttpRequestHeadersInterfaceMock {
	readonly [id: string]: HttpHeaderValue;
}

const mobileRE =
	/(android|bb\d+|meego).+mobile|armv7l|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series[46]0|samsungbrowser.*mobile|symbian|treo|up\.(browser|link)|vodafone|wap|windows (ce|phone)|xda|xiino/i;
const notMobileRE = /CrOS/;
const tabletRE = /android|ipad|playbook|silk/i;

interface HttpRequestInterfaceMock {
	readonly headers: HttpRequestHeadersInterfaceMock;
	readonly url?: string;
	readonly method?: string;
	readonly body?: unknown;
}

type UserAgentSource = string | HttpRequestInterfaceMock;

export interface IsMobileOptions {
	readonly ua?: UserAgentSource;
	readonly tablet?: boolean;
	readonly featureDetect?: boolean;
}

function extractUserAgent(ua: UserAgentSource): string | null {
	if (typeof ua === 'string') {
		return ua;
	}

	if (ua && typeof ua === 'object' && ua.headers) {
		const userAgentHeader = ua.headers['user-agent'];
		if (typeof userAgentHeader === 'string') {
			return userAgentHeader;
		}
	}

	return null;
}

// to check if we're in a browser environment
function isBrowserEnvironment(): boolean {
	return (
		typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string'
	);
}

// to detect iPad via feature detection
function isIpadViaFeatureDetection(): boolean {
	return !!(
		isBrowserEnvironment() &&
		navigator.maxTouchPoints > 1 &&
		navigator.userAgent.includes('Macintosh') &&
		navigator.userAgent.includes('Safari')
	);
}

export function isMobile(opts: Readonly<IsMobileOptions> = {}): boolean {
	let userAgent: string | null = null;

	if (opts.ua !== undefined) {
		userAgent = extractUserAgent(opts.ua);
	} else if (isBrowserEnvironment()) {
		userAgent = navigator.userAgent;
	}

	if (typeof userAgent !== 'string' || userAgent.trim().length === 0) {
		return false;
	}

	const isMobileDevice =
		mobileRE.test(userAgent) && !notMobileRE.test(userAgent);

	if (isMobileDevice) {
		return true;
	}

	// Check for tablets
	if (opts.tablet && tabletRE.test(userAgent)) {
		return true;
	}

	if (opts.tablet && opts.featureDetect && isIpadViaFeatureDetection()) {
		return true;
	}

	return false;
}

export function isMobileDevice(): boolean {
	return isMobile({});
}

export function isMobileOrTablet(): boolean {
	return isMobile({ tablet: true });
}

export function isHttpRequest(obj: unknown): obj is HttpRequestInterfaceMock {
	return (
		typeof obj === 'object' &&
		obj !== null &&
		'headers' in obj &&
		typeof (obj as HttpRequestInterfaceMock).headers === 'object'
	);
}
