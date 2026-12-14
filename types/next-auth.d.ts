import type { BackendSession } from 'auth/backend';
import type { AuthIdentity } from 'interfaces/auth';

declare module 'next-auth' {
	interface Session {
		user: AuthIdentity;
	}

	interface User {
		backendSession?: BackendSession;
	}
}

declare module 'next-auth/jwt' {
	interface JWT {
		backendSession?: BackendSession;
	}
}
