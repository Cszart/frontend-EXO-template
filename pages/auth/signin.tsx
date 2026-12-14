import type { GetServerSideProps } from 'next';
import { readServerSession } from 'auth/serverSession';
import { safeReturnTo } from 'auth/returnTo';
import { signInError } from 'auth/signIn';
import { SignInScreen, type SignInProps } from 'components/screens/auth/signin';

export const getServerSideProps: GetServerSideProps<SignInProps> = async (
	context
) => {
	const callbackUrl = safeReturnTo(context.query.callbackUrl);
	const session = await readServerSession(context);
	if (session?.user)
		return { redirect: { destination: callbackUrl, permanent: false } };

	return {
		props: {
			callbackUrl,
			...(context.query.error
				? { initialError: signInError(context.query.error) }
				: {}),
			...(context.query.registered === '1'
				? { notice: 'Your account was created. Sign in to continue.' }
				: {}),
			...(context.query.expired === '1'
				? { notice: 'Your session ended. Sign in to continue.' }
				: {}),
		},
	};
};

export default SignInScreen;
