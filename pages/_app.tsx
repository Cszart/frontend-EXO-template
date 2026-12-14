import type { AppProps } from 'next/app';
import { SessionProvider } from 'next-auth/react';
import Head from 'next/head';
import { Toaster } from 'sonner';
import { pageAccess } from 'auth/accessPolicy';
import { AuthGuard } from 'components/auth/AuthGuard';

import '../styles/home.css';
import '../styles/global-tailwind.css';
import '../styles/globals.scss';
import '../styles/globals.css';
import '../components/text-editor/themes/default_theme.css';

export default function App({
	Component,
	pageProps: { session, ...pageProps },
	router,
}: AppProps) {
	const rule = pageAccess(router.pathname);
	const page = <Component {...pageProps} />;
	const account = session?.user;
	const sessionKey = account
		? JSON.stringify([account.id, account.roles, account.permissions])
		: 'guest';
	return (
		<SessionProvider
			key={sessionKey}
			session={session}
			refetchInterval={30}
			refetchWhenOffline={false}
		>
			<Head>
				<title>Frontend template</title>
			</Head>
			{rule ? (
				<AuthGuard key={router.pathname} {...rule}>
					{page}
				</AuthGuard>
			) : (
				page
			)}
			<Toaster richColors position="top-right" />
		</SessionProvider>
	);
}
