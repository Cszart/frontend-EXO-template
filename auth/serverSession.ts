import type { GetServerSidePropsContext } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './authOptions';

export function readServerSession({ req, res }: GetServerSidePropsContext) {
	res.setHeader('Cache-Control', 'private, no-store');
	return getServerSession(req, res, authOptions);
}
