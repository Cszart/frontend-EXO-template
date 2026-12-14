import { useEffect, useState } from 'react';
import type { JSX } from 'react';
import { useForm } from 'react-hook-form';
import { saveAs } from 'file-saver';
import { toast } from 'sonner';
import { ArrowDownTrayIcon } from '@heroicons/react/20/solid';

import { Layout } from 'components/layout';
import { Button, Tabs, Typography } from 'components/common';
import { Input } from 'components/form';
import SimpleTextEditor from 'components/text-editor/textEditor';
import { emailService } from 'api_services';
import useModal from 'hooks/useModal';
import type { EmailTemplateI } from 'interfaces';

export default function EmailContentEditorScreen({
	templateId,
}: {
	templateId?: number;
}): JSX.Element {
	const [template, setTemplate] = useState<EmailTemplateI>();
	const [loadError, setLoadError] = useState(false);
	const [previewContent, setPreviewContent] = useState('');
	const [currentOption, setCurrentOption] = useState('email_content');
	const [templateName, setTemplateName] = useState('');
	const { Modal, show, hide } = useModal();
	const {
		register,
		reset,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<{ name: string }>();

	useEffect(() => {
		if (!templateId) return;
		let active = true;
		emailService
			.getTemplateById(templateId)
			.then(({ data }) => {
				if (!active) return;
				setTemplate(data);
				setTemplateName(data.name);
				setPreviewContent(data.content);
			})
			.catch(() => {
				if (active) setLoadError(true);
			});
		return () => {
			active = false;
		};
	}, [templateId]);

	function showSaveDialog(): void {
		reset({ name: templateName });
		show();
	}

	async function saveTemplate({ name }: { name: string }): Promise<void> {
		try {
			const payload = { name: name.trim(), content: previewContent };
			const { data } = templateId
				? await emailService.updateTemplate(templateId, payload)
				: await emailService.createTemplate(payload);
			setTemplateName(data.name);
			toast.success(templateId ? 'Template updated.' : 'Template created.');
			hide();
		} catch {
			toast.error('Could not save the template. Please try again.');
		}
	}

	if (templateId && !template) {
		return (
			<Layout title="Edit template">
				{loadError ? (
					<p role="alert">Could not load the template.</p>
				) : (
					<p role="status">Loading template…</p>
				)}
			</Layout>
		);
	}

	return (
		<Layout title="Content editor for Email">
			<div className="mb-10 flex items-center justify-between gap-4">
				<Typography type="custom-h4" className="font-bold">
					{templateName}
				</Typography>
				<Button
					label="Download"
					decoration="not-fill"
					size="extra-small"
					iconRight
					icon={<ArrowDownTrayIcon className="h-6 w-6" />}
					onClick={() =>
						saveAs(
							new Blob([previewContent], { type: 'text/html' }),
							'template.html'
						)
					}
				/>
			</div>

			<div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
				<div className="flex min-w-0 flex-col gap-2">
					<Typography type="link-1" text="Editor" className="mb-2 text-left" />
					<SimpleTextEditor
						onChange={setPreviewContent}
						defaultHtml={template?.content}
					/>
				</div>
				<div className="flex min-w-0 flex-col gap-2">
					<Tabs
						currentOption={currentOption}
						setCurrentOption={setCurrentOption}
						optionsTabs={[
							{ label: 'Email preview', name: 'email_content' },
							{ label: 'Preview raw content', name: 'preview_content' },
						]}
					/>
					{currentOption === 'email_content' ? (
						<iframe
							title="Email preview"
							sandbox=""
							referrerPolicy="no-referrer"
							srcDoc={previewContent}
							className="min-h-[400px] w-full rounded-lg border border-dark-40"
						/>
					) : (
						<pre className="min-h-[400px] overflow-auto whitespace-pre-wrap rounded-lg border border-dark-40 p-4">
							{previewContent}
						</pre>
					)}
				</div>
			</div>

			<div className="mt-6 flex justify-end">
				<Button
					label="Save changes"
					decoration="line-primary"
					size="extra-small"
					disabled={!previewContent}
					onClick={showSaveDialog}
				/>
			</div>
			<Modal title="Template name">
				<form className="mt-4" onSubmit={handleSubmit(saveTemplate)}>
					<Input
						name="name"
						title="Name"
						register={register}
						rules={{ validate: (value) => !!value.trim() || 'Enter a name.' }}
						error={errors.name}
					/>
					<div className="mt-8 flex justify-center gap-4">
						<Button
							label="Cancel"
							decoration="line-primary"
							size="extra-small"
							onClick={hide}
						/>
						<Button
							label="Save"
							type="submit"
							decoration="fill"
							size="extra-small"
							disabled={isSubmitting}
							loading={isSubmitting}
						/>
					</div>
				</form>
			</Modal>
		</Layout>
	);
}
