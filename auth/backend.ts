import type { AuthIdentity, LoginPayload } from 'interfaces/auth';
import type { JWT } from 'next-auth/jwt';

export interface BackendSession {
	account: Omit<AuthIdentity, 'roles' | 'permissions'>;
	accessToken: string;
	expiresAt: number;
}

export async function backendRequest(
	path: string,
	init: RequestInit = {}
): Promise<Response> {
	const base = new URL(process.env.API_BASE_URL ?? '');
	if (
		!['http:', 'https:'].includes(base.protocol) ||
		base.username ||
		base.password ||
		base.search ||
		base.hash
	) {
		throw new Error('Invalid API_BASE_URL');
	}
	return fetch(`${base.href.replace(/\/$/, '')}${path}`, {
		...init,
		cache: 'no-store',
		redirect: 'error',
		signal: AbortSignal.timeout(8_000),
	});
}

function record(value: unknown): Record<string, unknown> | undefined {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: undefined;
}

export function responseData(value: unknown, expectedStatus: number): unknown {
	const payload = record(value);
	return payload?.status === expectedStatus ? payload.data : undefined;
}

function grantKeys(value: unknown): value is string[] {
	return (
		Array.isArray(value) &&
		value.every(
			(key): key is string =>
				typeof key === 'string' &&
				key.length > 0 &&
				key === key.trim().toLowerCase()
		)
	);
}

function parseIdentity(data: unknown): AuthIdentity | undefined {
	const user = record(data);
	if (!user) return undefined;
	const { id, email, name, image, roles, permissions } = user;
	if (
		typeof id !== 'number' ||
		!Number.isSafeInteger(id) ||
		id <= 0 ||
		typeof email !== 'string' ||
		!email.includes('@') ||
		typeof name !== 'string' ||
		!name.trim() ||
		typeof image !== 'string' ||
		!grantKeys(roles) ||
		!grantKeys(permissions)
	)
		return undefined;
	return { id, email, name, image, roles, permissions };
}

export async function signInWithBackend(
	credentials: LoginPayload
): Promise<BackendSession | null> {
	const response = await backendRequest('/auth/login', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(credentials),
	});
	if (response.status === 401 || response.status === 400) return null;
	if (response.status !== 200) throw new Error('Login unavailable');

	const data = record(responseData(await response.json(), 200));
	const identity = parseIdentity(data);
	const accessToken = data?.accessToken;
	const expiresAt = data?.accessTokenExpiresAt;
	if (
		!identity ||
		typeof accessToken !== 'string' ||
		!/^\S+$/.test(accessToken) ||
		typeof expiresAt !== 'number' ||
		!Number.isSafeInteger(expiresAt) ||
		expiresAt <= Date.now() ||
		expiresAt > 8_640_000_000_000_000
	)
		throw new Error('Invalid login response');

	const { id, email, name, image } = identity;
	return { accessToken, expiresAt, account: { id, email, name, image } };
}

export function activeBackendSession(
	token: JWT | null
): BackendSession | undefined {
	const session = token?.backendSession;
	return session && session.expiresAt > Date.now() ? session : undefined;
}

export class SessionEnded extends Error {}

export async function currentIdentity(
	session: BackendSession
): Promise<AuthIdentity> {
	const accountWithoutGrants = {
		...session.account,
		roles: [],
		permissions: [],
	};
	try {
		const response = await backendRequest('/auth/me', {
			headers: { Authorization: `Bearer ${session.accessToken}` },
		});
		if (response.status === 401) throw new SessionEnded();
		if (response.ok) {
			const identity = parseIdentity(responseData(await response.json(), 200));
			if (identity?.id === session.account.id) return identity;
		}
	} catch (error) {
		if (error instanceof SessionEnded) throw error;
	}

	// During an outage, keep the account signed in and withhold unverified grants.
	return accountWithoutGrants;
}
