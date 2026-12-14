import { withPageAccess } from 'components/auth/requireAuth';
import UsersScreen from 'components/screens/settings/user';
import AppRoutes from 'const/routes';

export const getServerSideProps = withPageAccess(AppRoutes.SETTINGS_USER);

export default UsersScreen;
