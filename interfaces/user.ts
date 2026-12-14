import type { PermissionI } from './permissions';
import type { RoleI } from './roles';

export interface UserProfile {
	email: string;
	username: string;
	name: string;
	image?: string;
}

export interface UserI extends UserProfile {
	id: number;
	image: string;
	roles: RoleI[];
	permissions: PermissionI[];
	effectivePermissions: string[];
}
