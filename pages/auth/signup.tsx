import type { GetServerSideProps } from 'next';
import { safeReturnTo } from 'auth/returnTo';
import { readServerSession } from 'auth/serverSession';
import { SignUpScreen } from 'components/screens/auth/signup';

export const getServerSideProps: GetServerSideProps<{
	callbackUrl: string;
}> = async (context) => {
	const callbackUrl = safeReturnTo(context.query.callbackUrl);
	const session = await readServerSession(context);
	return session?.user
		? { redirect: { destination: callbackUrl, permanent: false } }
		: { props: { callbackUrl } };
};

export default SignUpScreen;
