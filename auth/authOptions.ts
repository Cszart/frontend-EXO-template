import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import AppRoutes from 'const/routes';
import {
	activeBackendSession,
	currentIdentity,
	SessionEnded,
	signInWithBackend,
} from './backend';
import { safeReturnTo } from './returnTo';

export const authOptions: NextAuthOptions = {
	session: { strategy: 'jwt', maxAge: 12 * 60 * 60 },
	pages: { signIn: AppRoutes.AUTH_SIGN_IN, error: AppRoutes.AUTH_SIGN_IN },
	providers: [
		CredentialsProvider({
			credentials: {
				email: { label: 'Email', type: 'email' },
				password: { label: 'Password', type: 'password' },
			},
			async authorize(credentials) {
				const email =
					typeof credentials?.email === 'string'
						? credentials.email.trim()
						: '';
				const password = credentials?.password;
				if (!email || typeof password !== 'string' || !password) return null;

				try {
					const backendSession = await signInWithBackend({ email, password });
					return backendSession
						? { id: String(backendSession.account.id), backendSession }
						: null;
				} catch {
					throw new Error('AuthUnavailable');
				}
			},
		}),
	],
	callbacks: {
		redirect({ url, baseUrl }) {
			const origin = new URL(baseUrl).origin;
			try {
				const target = new URL(url, origin);
				if (target.origin === origin) {
					return (
						origin + safeReturnTo(target.pathname + target.search + target.hash)
					);
				}
			} catch {
				// Invalid callback URLs use the dashboard.
			}
			return origin + AppRoutes.HOME;
		},
		jwt({ token, user }) {
			return user?.backendSession
				? { sub: user.id, backendSession: user.backendSession }
				: token;
		},
		async session({ session, token }) {
			const backendSession = activeBackendSession(token);
			if (!backendSession) throw new SessionEnded();

			const user = await currentIdentity(backendSession);
			const expires = new Date(
				Math.min(Date.parse(session.expires), backendSession.expiresAt)
			).toISOString();
			return { user, expires };
		},
	},
	logger: {
		error(code, metadata) {
			if (code === 'JWT_SESSION_ERROR' && metadata instanceof SessionEnded)
				return;
			console.error('[auth]', code);
		},
	},
};
