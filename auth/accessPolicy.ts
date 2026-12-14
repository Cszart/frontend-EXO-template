import Permissions from 'const/permissions';
import Roles from 'const/role';
import AppRoutes from 'const/routes';
import type { AccessClaims } from 'interfaces/auth';

export interface AccessRule {
	allowedRoles?: readonly string[];
	allowedPermissions?: readonly string[];
	match?: 'any' | 'all';
}

export function canAccess(
	user: AccessClaims | null | undefined,
	rule: AccessRule = {}
): boolean {
	if (!user) return false;

	const matches = [
		...(rule.allowedRoles ?? []).map((role) => user.roles.includes(role)),
		...(rule.allowedPermissions ?? []).map((permission) =>
			user.permissions.includes(permission)
		),
	];
	if (!matches.length) return true;
	return rule.match === 'all' ? matches.every(Boolean) : matches.some(Boolean);
}

const permission = (key: Permissions): AccessRule => ({
	allowedPermissions: [key],
});
const adminOnly: AccessRule = { allowedRoles: [Roles.ADMIN] };

export const access = {
	users: {
		view: permission(Permissions.USER_MANAGEMENT_VIEW),
		create: permission(Permissions.USER_MANAGEMENT_CREATE),
		edit: permission(Permissions.USER_MANAGEMENT_EDIT),
		delete: permission(Permissions.USER_MANAGEMENT_DELETE),
		assignRoles: adminOnly,
	},
	roles: {
		view: permission(Permissions.ROLE_MANAGEMENT_VIEW),
		manage: adminOnly,
	},
	permissions: {
		view: permission(Permissions.PERMISSION_MANAGEMENT_VIEW),
		manage: adminOnly,
	},
	email: {
		view: permission(Permissions.EMAIL_TEMPLATES_VIEW),
		create: permission(Permissions.EMAIL_TEMPLATES_CREATE),
		edit: {
			allowedPermissions: [
				Permissions.EMAIL_TEMPLATES_VIEW,
				Permissions.EMAIL_TEMPLATES_EDIT,
			],
			match: 'all',
		} satisfies AccessRule,
	},
};

const pageRules = {
	[AppRoutes.HOME]: {},
	[AppRoutes.SETTINGS_USER]: access.users.view,
	[AppRoutes.SETTINGS_ROLES]: access.roles.view,
	[AppRoutes.SETTINGS_PERMISSIONS]: access.permissions.view,
	[AppRoutes.EMAIL_CONTENT_EDITOR]: access.email.create,
	[AppRoutes.EMAIL_TEMPLATES_LIST]: access.email.view,
	[AppRoutes.EMAIL_EDIT_TEMPLATE]: access.email.edit,
} satisfies Partial<Record<AppRoutes, AccessRule>>;

export type ProtectedRoute = keyof typeof pageRules;

export function pageAccess(path: string): AccessRule | undefined {
	return Object.hasOwn(pageRules, path)
		? pageRules[path as ProtectedRoute]
		: undefined;
}
