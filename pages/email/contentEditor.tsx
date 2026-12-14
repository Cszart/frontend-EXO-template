import { withPageAccess } from 'components/auth/requireAuth';
import EmailContentEditorScreen from 'components/screens/email/contentEditor';
import AppRoutes from 'const/routes';

export const getServerSideProps = withPageAccess(
	AppRoutes.EMAIL_CONTENT_EDITOR
);

export default EmailContentEditorScreen;
