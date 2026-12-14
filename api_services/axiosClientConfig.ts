import axios from 'axios';
import AppRoutes from 'const/routes';
import { signOut } from 'next-auth/react';
import { signInDestination } from 'auth/returnTo';

export class ApiError extends Error {
	constructor(readonly status: number | undefined) {
		super('The request could not be completed.');
	}
}

const client = axios.create({ baseURL: '/api/backend' });
let redirecting = false;

async function handleAccessFailure(status: number | undefined): Promise<void> {
	if (
		typeof window === 'undefined' ||
		redirecting ||
		(status !== 401 && status !== 403)
	)
		return;
	redirecting = true;

	if (status === 403) {
		window.location.replace(AppRoutes.NOT_AUTHORIZED);
		return;
	}

	const callbackUrl = window.location.pathname + window.location.search;
	try {
		await signOut({ redirect: false });
	} finally {
		window.location.replace(signInDestination(callbackUrl, 'expired'));
	}
}

client.interceptors.response.use(
	(response) => response.data,
	(error: unknown) => {
		const status = axios.isAxiosError(error)
			? error.response?.status
			: undefined;
		if (axios.isAxiosError(error) && error.config?.url !== '/signup') {
			void handleAccessFailure(status).catch(() => undefined);
		}
		throw new ApiError(status);
	}
);

export default client;
