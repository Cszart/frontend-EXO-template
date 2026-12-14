import type { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import {
	activeBackendSession,
	backendRequest,
	responseData,
} from 'auth/backend';

const resources = new Set(['users', 'roles', 'permissions', 'email-templates']);
const numericId = /^[1-9]\d{0,9}$/;
const validId = (id: string | undefined): boolean =>
	!!id && numericId.test(id) && Number(id) <= 2147483647;

function getEndpoint(parts: string[], method: string): string | undefined {
	const [resource, id, relation, roleId] = parts;
	if (resource === 'signup' && parts.length === 1 && method === 'POST') {
		return '/auth/signup';
	}
	if (!resources.has(resource)) return undefined;

	if (parts.length === 1 && ['GET', 'POST'].includes(method))
		return '/' + resource;
	if (
		parts.length === 2 &&
		validId(id) &&
		['GET', 'PUT', 'DELETE'].includes(method)
	) {
		return `/${resource}/${id}`;
	}
	if (
		parts.length === 4 &&
		resource === 'users' &&
		validId(id) &&
		relation === 'roles' &&
		validId(roleId) &&
		['PUT', 'DELETE'].includes(method)
	)
		return `/users/${id}/roles/${roleId}`;

	return undefined;
}

const messages: Partial<Record<number, string>> = {
	400: 'Check the information you entered.',
	401: 'Please sign in to continue.',
	403: 'You do not have access to this action.',
	404: 'This resource could not be found.',
	409: 'An existing record conflicts with this request.',
	429: 'Too many requests. Please try again later.',
	502: 'The service is unavailable. Please try again.',
};

function fail(res: NextApiResponse, status: number): void {
	res.status(status).json({ status, message: messages[status] });
}

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse
): Promise<void> {
	res.setHeader('Cache-Control', 'private, no-store');
	const method = req.method ?? '';
	const parts = Array.isArray(req.query.path) ? req.query.path : [];
	const endpoint = getEndpoint(parts, method);
	if (!endpoint) return fail(res, 404);

	const signup = endpoint === '/auth/signup';
	const requiresBody =
		method === 'POST' || (method === 'PUT' && parts.length === 2);
	if (method !== 'GET' && req.headers.origin) {
		const origin = process.env.NEXTAUTH_URL
			? new URL(process.env.NEXTAUTH_URL).origin
			: undefined;
		if (req.headers.origin !== origin) return fail(res, 403);
	}
	if (
		requiresBody &&
		!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '')
	) {
		return fail(res, 400);
	}

	try {
		const headers: Record<string, string> = {};
		if (!signup) {
			if (req.headers.authorization) return fail(res, 400);
			const token = await getToken({ req });
			const session = activeBackendSession(token);
			if (!session) return fail(res, 401);
			headers.Authorization = `Bearer ${session.accessToken}`;
		}

		if (requiresBody) headers['Content-Type'] = 'application/json';
		const upstream = await backendRequest(endpoint, {
			method,
			headers,
			body: requiresBody ? JSON.stringify(req.body) : undefined,
		});
		if (!upstream.ok)
			return fail(res, messages[upstream.status] ? upstream.status : 502);

		const result: unknown = await upstream.json();
		if (signup) {
			if (upstream.status !== 201 || responseData(result, 201) === undefined)
				return fail(res, 502);
			res
				.status(201)
				.json({ status: 201, message: 'Account created.', data: null });
			return;
		}
		res.status(upstream.status).json(result);
	} catch {
		fail(res, 502);
	}
}
