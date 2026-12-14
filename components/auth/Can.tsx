import type { JSX, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import { canAccess, type AccessRule } from 'auth/accessPolicy';

interface CanProps extends AccessRule {
	children: ReactNode;
	fallback?: ReactNode;
}

export function Can({
	children,
	fallback = null,
	...rule
}: CanProps): JSX.Element {
	const { data: session } = useSession();
	return <>{canAccess(session?.user, rule) ? children : fallback}</>;
}
