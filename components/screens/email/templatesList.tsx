import { useEffect, useState } from 'react';
import type { JSX } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { emailService } from 'api_services';
import { access, canAccess } from 'auth/accessPolicy';
import SimpleTable from 'components/common/tables/simpleTable';
import { Layout } from 'components/layout';
import AppRoutes from 'const/routes';
import type { EmailTemplateI } from 'interfaces';

export default function EmailTemplatesListScreen(): JSX.Element {
	const router = useRouter();
	const { data: session } = useSession();
	const canEdit = canAccess(session?.user, access.email.edit);
	const [templates, setTemplates] = useState<EmailTemplateI[]>();
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		let mounted = true;
		emailService
			.getAllTemplates()
			.then(({ data }) => {
				if (mounted) setTemplates(data);
			})
			.catch(() => {
				if (mounted) setFailed(true);
			});
		return () => {
			mounted = false;
		};
	}, []);

	return (
		<Layout title="Templates List">
			{failed ? (
				<p role="alert">Could not load the templates.</p>
			) : (
				<SimpleTable<EmailTemplateI>
					columns={[
						{ header: 'Name', content: (template) => <p>{template.name}</p> },
						{ header: 'UUID', content: (template) => <p>{template.uuid}</p> },
						{
							header: 'Created at',
							content: (template) => <p>{template.createdAt}</p>,
						},
						{
							header: 'Modified at',
							content: (template) => <p>{template.modifiedAt}</p>,
						},
					]}
					rows={templates}
					rowActions={(template) =>
						canEdit
							? [
									{
										label: 'Edit',
										name: 'edit',
										onClick: () => {
											void router.push({
												pathname: AppRoutes.EMAIL_EDIT_TEMPLATE,
												query: { id: template.id },
											});
										},
									},
								]
							: []
					}
				/>
			)}
		</Layout>
	);
}
