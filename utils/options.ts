import { canAccess, pageAccess } from 'auth/accessPolicy';
import type { AccessClaims } from 'interfaces/auth';
import type { NavigationOptions } from 'interfaces/components/navigationOption';

export function filterNavigationOptionsByRolesOrPermissions(
	options: NavigationOptions[],
	user?: AccessClaims | null
): NavigationOptions[] {
	const visible: NavigationOptions[] = [];
	for (const option of options) {
		const rule = option.href ? pageAccess(option.href) : undefined;
		if (rule && !canAccess(user, rule)) continue;
		if (
			(option.roles?.length || option.permissions?.length) &&
			!canAccess(user, {
				allowedRoles: option.roles,
				allowedPermissions: option.permissions,
			})
		)
			continue;

		if (option.subOptions) {
			const subOptions = filterNavigationOptionsByRolesOrPermissions(
				option.subOptions,
				user
			);
			if (subOptions.length || option.href || option.onClick)
				visible.push({ ...option, subOptions });
		} else {
			visible.push(option);
		}
	}
	return visible;
}
