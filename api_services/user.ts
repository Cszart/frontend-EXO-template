import client from './axiosClientConfig';
import type { HttpResponse } from 'interfaces/httpClient';
import type { UserI, UserProfile } from 'interfaces/user';

export const userService = {
	getAll(): Promise<HttpResponse<UserI[]>> {
		return client.get('/users');
	},
	getById(id: number): Promise<HttpResponse<UserI>> {
		return client.get(`/users/${id}`);
	},
	create(data: UserProfile): Promise<HttpResponse<UserI>> {
		return client.post('/users', data);
	},
	update(id: number, data: Partial<UserProfile>): Promise<HttpResponse<UserI>> {
		return client.put(`/users/${id}`, data);
	},
	delete(id: number): Promise<HttpResponse<null>> {
		return client.delete(`/users/${id}`);
	},
	assignRole(id: number, roleId: number): Promise<HttpResponse<UserI>> {
		return client.put(`/users/${id}/roles/${roleId}`);
	},
	removeRole(id: number, roleId: number): Promise<HttpResponse<UserI>> {
		return client.delete(`/users/${id}/roles/${roleId}`);
	},
};
