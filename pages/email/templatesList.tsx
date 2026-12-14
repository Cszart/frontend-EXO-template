import { withPageAccess } from 'components/auth/requireAuth';
import EmailTemplatesListScreen from 'components/screens/email/templatesList';
import AppRoutes from 'const/routes';

export const getServerSideProps = withPageAccess(
	AppRoutes.EMAIL_TEMPLATES_LIST
);

export default EmailTemplatesListScreen;
