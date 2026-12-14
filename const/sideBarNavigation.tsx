import type { NavigationOptions } from 'interfaces';
import AppRoutes from './routes';
import {
	Cog6ToothIcon,
	EnvelopeIcon,
	EyeIcon,
	HomeIcon,
} from '@heroicons/react/20/solid';

const cmsSidebarNavigation: NavigationOptions[] = [
	{
		name: 'dashboard',
		label: 'Dashboard',
		href: AppRoutes.HOME,
		icon: <HomeIcon className="h-4 w-4 text-white" />,
	},
	{
		name: 'settings',
		label: 'Settings',
		icon: <Cog6ToothIcon className="h-4 w-4 text-white" />,
		subOptions: [
			{ name: 'roles', label: 'Roles', href: AppRoutes.SETTINGS_ROLES },
			{
				name: 'permissions',
				label: 'Permissions',
				href: AppRoutes.SETTINGS_PERMISSIONS,
			},
			{ name: 'users', label: 'Users', href: AppRoutes.SETTINGS_USER },
		],
	},
	{
		name: 'email',
		label: 'Email',
		icon: <EnvelopeIcon className="h-4 w-4 text-white" />,
		subOptions: [
			{
				name: 'emailEditor',
				label: 'Editor',
				href: AppRoutes.EMAIL_CONTENT_EDITOR,
			},
			{
				name: 'emailTemplates',
				label: 'Templates',
				href: AppRoutes.EMAIL_TEMPLATES_LIST,
			},
		],
	},
	{
		name: 'guide-styles',
		label: 'Guide styles',
		href: AppRoutes.GUIDE_STYLES,
		icon: <EyeIcon className="h-4 w-4 text-white" />,
	},
];

export default cmsSidebarNavigation;
