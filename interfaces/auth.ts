export interface AccessClaims {
	roles: readonly string[];
	permissions: readonly string[];
}

export interface AuthIdentity extends AccessClaims {
	id: number;
	email: string;
	name: string;
	image: string;
}

export interface LoginPayload {
	email: string;
	password: string;
}

export interface SignUpPayload extends LoginPayload {
	name: string;
	username: string;
	image?: string;
}
