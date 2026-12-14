import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Layout } from 'components/layout';
import { PermissionI } from 'interfaces';
import { permissionService } from 'api_services';
import SimpleTable from 'components/common/tables/simpleTable';
import useModal from 'hooks/useModal';
import { useForm } from 'react-hook-form';
import { InputText } from 'components/form';
import { Button } from 'components/common';
import { DeleteModalContent } from 'components/modals';
import { access, canAccess } from 'auth/accessPolicy';
import { useSession } from 'next-auth/react';

const PermissionsScreen = (): JSX.Element => {
	// - Utils
	const { data: session } = useSession();
	const canManage = canAccess(session?.user, access.permissions.manage);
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
	const {
		Modal: ModalCreatePermission,
		show: showCreatePermission,
		hide: hideCreatePermission,
	} = useModal();
	const {
		Modal: ModalDeletePermission,
		show: showDeletePermission,
		hide: hideDeletePermission,
	} = useModal();

	// - Data
	const [permissionsData, setPermissionsData] = useState<PermissionI[]>();
	const [idSelectedPermission, setIdSelectedPermission] = useState<
		number | undefined
	>();

	// - Rules
	const rules = {
		category: {
			required: { value: true, message: 'Enter a category.' },
		},
	};

	// - Functions
	async function fetchPermissions(): Promise<void> {
		const permissionsResponse = await permissionService.getAll();

		if (permissionsResponse.status == 200) {
			setPermissionsData(permissionsResponse.data);
		} else {
			setPermissionsData([]);
		}
	}

	async function handleSubmitData(
		formData: Record<string, string>
	): Promise<void> {
		if (!canManage) return;
		setIsLoading(true);
		try {
			const payload = {
				category: formData.category.trim(),
				subCategory: formData.subCategory.trim(),
				permission: formData.permission.trim(),
			};
			const response = idSelectedPermission
				? await permissionService.update(idSelectedPermission, payload)
				: await permissionService.create(payload);
			hideCreatePermission();
			reset();
			setIdSelectedPermission(undefined);
			toast.success(response.message);
			await fetchPermissions().catch(() => {
				toast.error('Could not refresh permissions.');
			});
		} catch {
			toast.error('Could not save the permission.');
		} finally {
			setIsLoading(false);
		}
	}

	async function handleDeletePermission(): Promise<void> {
		if (!idSelectedPermission || !canManage) return;
		setIsLoading(true);
		try {
			const response = await permissionService.delete(idSelectedPermission);
			hideDeletePermission();
			setIdSelectedPermission(undefined);
			toast.success(response.message);
			await fetchPermissions().catch(() => {
				toast.error('Could not refresh permissions.');
			});
		} catch {
			toast.error('Could not delete the permission.');
		} finally {
			setIsLoading(false);
		}
	}

	// Function to handle editing a permission
	const handleEditPermission = (permission: PermissionI): void => {
		// Set the initial values for the form fields
		setValue('category', permission.category);
		setValue('subCategory', permission.subCategory);
		setValue('permission', permission.permission);
		setIdSelectedPermission(permission.id);

		// Show the modal for editing the permission
		showCreatePermission();
	};

	// - UseEffects
	// Fetch permissions data and set State
	useEffect(() => {
		void fetchPermissions().catch(() => {
			toast.error('Could not load permissions.');
			setPermissionsData([]);
		});
	}, []);

	return (
		<Layout
			withHeader
			withSidebar
			title="Permissions Management"
			buttonTitle="Create a Permission"
			onClickButton={showCreatePermission}
			actionAccess={access.permissions.manage}
		>
			<SimpleTable<PermissionI>
				columns={[
					{
						header: 'UUID',
						content: (instance) => <p>{instance.uuid}</p>,
					},
					{
						header: 'Category',
						content: (instance) => <p>{instance.category}</p>,
					},
					{
						header: 'Sub Category',
						content: (instance) => <p>{instance.subCategory}</p>,
					},
					{
						header: 'Permission',
						content: (instance) => <p>{instance.permission}</p>,
					},
				]}
				rows={permissionsData}
				rowActions={(instance: PermissionI) =>
					canManage
						? [
								{
									label: 'Edit',
									name: 'edit',
									onClick: () => {
										handleEditPermission(instance);
									},
								},
								{
									label: 'Delete',
									name: 'delete',
									onClick: () => {
										setIdSelectedPermission(instance.id);
										showDeletePermission();
									},
								},
							]
						: []
				}
			/>

			{canManage && (
				<>
					<ModalCreatePermission
						title={`${idSelectedPermission ? 'Edit' : ' Create a'} Permission`}
					>
						<form
							className="mt-4 space-y-4"
							onSubmit={handleSubmit(handleSubmitData)}
						>
							<InputText
								register={register}
								name="category"
								title="Category"
								customPlaceholder="Principal area where the permission belongs (EX: users) "
								rules={rules.category}
								error={errors.category}
							/>
							<InputText
								register={register}
								name="subCategory"
								title="Sub Category"
								rules={{ required: 'Enter a subcategory.' }}
								error={errors.subCategory}
								customPlaceholder="Write a sub category (EX: management, post, comments)"
							/>
							<InputText
								register={register}
								name="permission"
								title="Permission"
								rules={{ required: 'Enter an action.' }}
								error={errors.permission}
								customPlaceholder="Write permission name or action"
							/>
							<div className="flex gap-x-4 w-full justify-center mt-8">
								<Button
									label="Cancel"
									decoration="line-primary"
									size="extra-small"
									type="button"
									disabled={isLoading}
									onClick={() => {
										hideCreatePermission();
										reset();
										setIdSelectedPermission(undefined);
									}}
								/>
								<Button
									type="submit"
									label="Save"
									decoration="fill"
									size="extra-small"
									disabled={!isDirty || !isValid}
									loading={isLoading}
								/>
							</div>
						</form>
					</ModalCreatePermission>

					<ModalDeletePermission title="Delete Permission">
						<DeleteModalContent
							type="permission"
							isLoading={isLoading}
							onClickCancel={() => {
								hideDeletePermission();
								setIdSelectedPermission(undefined);
							}}
							onClickSave={handleDeletePermission}
						/>
					</ModalDeletePermission>
				</>
			)}
		</Layout>
	);
};

export default PermissionsScreen;
