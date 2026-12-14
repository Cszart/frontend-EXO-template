import { withPageAccess } from 'components/auth/requireAuth';
import RolesScreen from 'components/screens/settings/roles';
import AppRoutes from 'const/routes';

export const getServerSideProps = withPageAccess(AppRoutes.SETTINGS_ROLES);

export default RolesScreen;
