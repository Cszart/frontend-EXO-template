import { withPageAccess } from 'components/auth/requireAuth';
import PermissionsScreen from 'components/screens/settings/permissions';
import AppRoutes from 'const/routes';

export const getServerSideProps = withPageAccess(
	AppRoutes.SETTINGS_PERMISSIONS
);

export default PermissionsScreen;
