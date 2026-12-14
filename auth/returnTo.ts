import AppRoutes from 'const/routes';

const localOrigin = 'http://exo.invalid';

export function safeReturnTo(value: unknown): string {
	if (
		typeof value !== 'string' ||
		!value.startsWith('/') ||
		value.startsWith('//')
	) {
		return AppRoutes.HOME;
	}
	try {
		const url = new URL(value, localOrigin);
		const path = decodeURIComponent(url.pathname);
		if (
			url.origin !== localOrigin ||
			path.startsWith('//') ||
			path.includes('\\') ||
			/^\/(?:api|_next|auth)(?:\/|$)/i.test(path) ||
			path === AppRoutes.NOT_AUTHORIZED
		) {
			return AppRoutes.HOME;
		}
		return url.pathname + url.search + url.hash;
	} catch {
		return AppRoutes.HOME;
	}
}

export function signInDestination(
	returnTo: unknown,
	reason?: 'expired' | 'registered'
): string {
	const query = new URLSearchParams();
	const destination = safeReturnTo(returnTo);
	if (destination !== AppRoutes.HOME) query.set('callbackUrl', destination);
	if (reason) query.set(reason, '1');
	return query.size
		? `${AppRoutes.AUTH_SIGN_IN}?${query}`
		: AppRoutes.AUTH_SIGN_IN;
}
