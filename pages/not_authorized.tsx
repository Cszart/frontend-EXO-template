import type { JSX } from 'react';
import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { readServerSession } from 'auth/serverSession';
import { LayoutLogin } from 'components/layout';
import AppRoutes from 'const/routes';

export const getServerSideProps: GetServerSideProps = async (context) => ({
	props: { session: await readServerSession(context) },
});

export default function NotAuthorized(): JSX.Element {
	return (
		<LayoutLogin>
			<div className="w-full space-y-4 text-center">
				<h1 className="text-2xl font-semibold">Access denied</h1>
				<p>Your account does not have access to this page or action.</p>
				<Link className="text-blue underline" href={AppRoutes.HOME}>
					Go to dashboard
				</Link>
			</div>
		</LayoutLogin>
	);
}
