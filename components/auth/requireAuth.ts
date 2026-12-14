import type { GetServerSideProps, Redirect } from 'next';
import type { Session } from 'next-auth';
import AppRoutes from 'const/routes';
import {
	canAccess,
	pageAccess,
	type AccessRule,
	type ProtectedRoute,
} from 'auth/accessPolicy';
import { signInDestination } from 'auth/returnTo';
import { readServerSession } from 'auth/serverSession';

interface RequireAuthProps extends AccessRule {
	session: Session | null;
	returnTo?: string;
	redirectTo?: string;
}

export function requireAuth({
	session,
	returnTo,
	redirectTo,
	...rule
}: RequireAuthProps): Redirect | undefined {
	if (canAccess(session?.user, rule)) return undefined;
	return {
		destination:
			redirectTo ??
			(session?.user ? AppRoutes.NOT_AUTHORIZED : signInDestination(returnTo)),
		permanent: false,
	};
}

export function withPageAccess(
	route: ProtectedRoute
): GetServerSideProps<{ session: Session | null }> {
	return async (context) => {
		const session = await readServerSession(context);
		const redirect = requireAuth({
			session,
			returnTo: context.resolvedUrl,
			...pageAccess(route),
		});
		return redirect ? { redirect } : { props: { session } };
	};
}
