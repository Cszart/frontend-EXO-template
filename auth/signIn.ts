import { signIn } from 'next-auth/react';
import type { LoginPayload } from 'interfaces/auth';

export async function submitCredentials(
	payload: LoginPayload,
	callbackUrl: string
): Promise<void> {
	const response = await signIn('credentials', {
		...payload,
		callbackUrl,
		redirect: false,
	}).catch(() => undefined);
	if (!response?.ok || response.error || !response.url) {
		throw new Error(signInError(response?.error));
	}
	window.location.assign(callbackUrl);
}

export function signInError(code: unknown): string {
	return code === 'CredentialsSignin'
		? 'The email or password is incorrect.'
		: 'Sign-in is unavailable. Please try again.';
}
