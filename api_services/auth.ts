import type { HttpResponse, SignUpPayload } from 'interfaces';
import client from './axiosClientConfig';

export function registerAccount(
	data: SignUpPayload
): Promise<HttpResponse<null>> {
	return client.post('/signup', data);
}
