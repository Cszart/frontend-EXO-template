import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Layout } from 'components/layout';
import { RoleI } from 'interfaces';
import SimpleTable from 'components/common/tables/simpleTable';
import { rolesService } from 'api_services';
import useModal from 'hooks/useModal';
import { InputText } from 'components/form';
import { useForm } from 'react-hook-form';
import { Button } from 'components/common';
import { DeleteModalContent } from 'components/modals';
import { access, canAccess } from 'auth/accessPolicy';
import { useSession } from 'next-auth/react';

const RolesScreen = (): JSX.Element => {
	//Utils
	const { data: session } = useSession();
	const canManage = canAccess(session?.user, access.roles.manage);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const {
		register,
		reset,
		handleSubmit,
		setValue,
		formState: { errors, isDirty, isValid },
	} = useForm({
		mode: 'onChange',
	});

	// - Modals
	const { Modal: ModalRole, show: showRole, hide: hideRole } = useModal();
	const {
		Modal: ModalDeleteRole,
		show: showDeleteRole,
		hide: hideDeleteRole,
	} = useModal();

	// - Data
	const [rolesData, setRolesData] = useState<RoleI[]>();
	const [idSelectedRole, setIdSelectedRole] = useState<number | undefined>();

	// - Rules
	const rules = {
		role: {
			required: { value: true, message: 'Enter a role name.' },
		},
	};

	// - Functions
	async function fetchRoles(): Promise<void> {
		const rolesResponse = await rolesService.getAll();

		if (rolesResponse.status == 200) {
			setRolesData(rolesResponse.data);
		} else {
			setRolesData([]);
		}
	}

	async function handleSubmitData(
		formData: Record<string, string>
	): Promise<void> {
		if (!canManage) return;
		setIsLoading(true);
		try {
			const payload = { role: formData.role.trim() };
			const response = idSelectedRole
				? await rolesService.update(idSelectedRole, payload)
				: await rolesService.create(payload);
			hideRole();
			reset();
			setIdSelectedRole(undefined);
			toast.success(response.message);
			await fetchRoles().catch(() => {
				toast.error('Could not refresh roles.');
			});
		} catch {
			toast.error('Could not save the role.');
		} finally {
			setIsLoading(false);
		}
	}

	async function handleDeleteRole(): Promise<void> {
		if (!idSelectedRole || !canManage) return;
		setIsLoading(true);
		try {
			const response = await rolesService.delete(idSelectedRole);
			hideDeleteRole();
			setIdSelectedRole(undefined);
			toast.success(response.message);
			await fetchRoles().catch(() => {
				toast.error('Could not refresh roles.');
			});
		} catch {
			toast.error('Could not delete the role.');
		} finally {
			setIsLoading(false);
		}
	}

	// Function to handle editing a role
	const handleEditRole = (role: RoleI): void => {
		// Set the initial values for the form fields
		setValue('role', role.role);
		setIdSelectedRole(role.id);

		// Show the modal for editing the role
		showRole();
	};

	// Fetch roles
	useEffect(() => {
		void fetchRoles().catch(() => {
			toast.error('Could not load roles.');
			setRolesData([]);
		});
	}, []);

	return (
		<Layout
			withHeader
			withSidebar
			title="Roles Management"
			buttonTitle="Create a Role"
			onClickButton={showRole}
			actionAccess={access.roles.manage}
		>
			<SimpleTable<RoleI>
				columns={[
					{
						header: 'UUID',
						content: (instance) => <p>{instance.uuid}</p>,
					},
					{
						header: 'Role',
						content: (instance) => <p>{instance.role}</p>,
					},
					{
						header: 'Created at',
						content: (instance) => <p>{instance.createdAt}</p>,
					},
					{
						header: 'Modified at',
						content: (instance) => <p>{instance.modifiedAt}</p>,
					},
				]}
				rows={rolesData}
				rowActions={(instance: RoleI) =>
					canManage
						? [
								{
									label: 'Edit',
									name: 'edit',
									onClick: () => {
										handleEditRole(instance);
									},
								},
								{
									label: 'Delete',
									name: 'delete',
									onClick: () => {
										setIdSelectedRole(instance.id);
										showDeleteRole();
									},
								},
							]
						: []
				}
			/>
			{/* Create and update role */}
			{canManage && (
				<>
					<ModalRole title={`${idSelectedRole ? 'Edit' : 'Create a'} Role`}>
						<form className="mt-4" onSubmit={handleSubmit(handleSubmitData)}>
							<InputText
								register={register}
								name="role"
								title="Role"
								customPlaceholder="Role"
								rules={rules.role}
								error={errors.role}
							/>
							<div className="flex gap-x-4 w-full justify-center mt-8">
								<Button
									label="Cancel"
									decoration="line-primary"
									size="extra-small"
									type="button"
									disabled={isLoading}
									onClick={() => {
										hideRole();
										reset();
										setIdSelectedRole(undefined);
									}}
								/>
								<Button
									type="submit"
									label="Save"
									decoration="fill"
									size="extra-small"
									loading={isLoading}
									disabled={!isDirty || !isValid}
								/>
							</div>
						</form>
					</ModalRole>

					<ModalDeleteRole title="Delete Role">
						<DeleteModalContent
							type="role"
							isLoading={isLoading}
							onClickCancel={() => {
								hideDeleteRole();
								setIdSelectedRole(undefined);
							}}
							onClickSave={handleDeleteRole}
						/>
					</ModalDeleteRole>
				</>
			)}
		</Layout>
	);
};

export default RolesScreen;
