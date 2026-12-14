import { useEffect } from 'react';
import type { JSX, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AppRoutes from 'const/routes';
import { canAccess, type AccessRule } from 'auth/accessPolicy';
import { signInDestination } from 'auth/returnTo';

interface AuthGuardProps extends AccessRule {
	redirectTo?: string;
	children: ReactNode;
}

export function AuthGuard({
	redirectTo,
	children,
	...rule
}: AuthGuardProps): JSX.Element | null {
	const { data: session, status } = useSession();
	const router = useRouter();
	const allowed = canAccess(session?.user, rule);
	const destination =
		status === 'loading' || allowed
			? undefined
			: (redirectTo ??
				(session?.user
					? AppRoutes.NOT_AUTHORIZED
					: signInDestination(router.asPath, 'expired')));

	useEffect(() => {
		if (destination) void router.replace(destination);
	}, [destination, router]);

	return allowed ? <>{children}</> : null;
}
