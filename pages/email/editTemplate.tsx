import type { JSX } from 'react';
import { useRouter } from 'next/router';
import { withPageAccess } from 'components/auth/requireAuth';
import EmailContentEditorScreen from 'components/screens/email/contentEditor';
import { Layout } from 'components/layout';
import AppRoutes from 'const/routes';

export const getServerSideProps = withPageAccess(AppRoutes.EMAIL_EDIT_TEMPLATE);

export default function EditTemplatePage(): JSX.Element {
	const { query } = useRouter();
	const id =
		typeof query.id === 'string' && /^[1-9]\d{0,9}$/.test(query.id)
			? Number(query.id)
			: 0;
	if (!id || id > 2147483647) {
		return (
			<Layout title="Edit template">
				<p>Select a template from the Templates page.</p>
			</Layout>
		);
	}
	return <EmailContentEditorScreen key={id} templateId={id} />;
}
