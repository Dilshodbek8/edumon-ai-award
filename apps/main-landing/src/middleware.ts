import { i18nRouter } from 'next-i18n-router';
import { NextResponse, type NextRequest } from 'next/server';
import { i18nConfig } from './utils/i18nConfig';

export function middleware(request: NextRequest) {
	const pathname = request.nextUrl.pathname;

	// Skip middleware for specific paths
	if (
		pathname.startsWith('/api') ||
		pathname.startsWith('/_next/static') ||
		pathname.startsWith('/_next/image') ||
		pathname.startsWith('/favicon.ico') ||
		pathname.startsWith('/images') ||
		pathname.startsWith('/site.webmanifest')
	) {
		return NextResponse.next();
	}
	return i18nRouter(request, i18nConfig);
}

export const config = {
	matcher: [
		/*
		 * Match all request paths except for the ones starting with:
		 * - api (API routes)
		 * - _next/static (static files)
		 * - _next/image (image optimization files)
		 * - favicon.ico (favicon file)
		 * - public folder
		 * - site.webmanifest (PWA manifest file)
		 */
		'/((?!api|_next/static|_next/image|favicon.ico|site.webmanifest).*)',
	],
};
