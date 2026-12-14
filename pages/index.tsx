import { withPageAccess } from 'components/auth/requireAuth';
import { Typography } from 'components/common';
import { Layout } from 'components/layout';
import AppRoutes from 'const/routes';
import Image from 'next/image';

const HomePage = (): JSX.Element => {
	return (
		<Layout dataCY="homePage" withSidebar>
			<div className="flex flex-col justify-center text-center items-center mt-20 w-full">
				<Image
					src="/icons/svg/welcome.svg"
					width={300}
					height={400}
					alt="welcome"
					className="mb-10"
				/>
				<Typography type="headline-2">Welcome to the Dashboard</Typography>
				<Typography type="subtitle-1" className="mt-3">
					Frontend Template
				</Typography>
			</div>
		</Layout>
	);
};

export const getServerSideProps = withPageAccess(AppRoutes.HOME);

export default HomePage;
