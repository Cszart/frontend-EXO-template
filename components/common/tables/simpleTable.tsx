import type {
	RowOptions,
	SimpleTableProps,
} from 'interfaces/components/tables';
import { Dropdown } from '../dropdown';
import { EllipsisVerticalIcon } from '@heroicons/react/24/solid';
import clsx from 'clsx';
import { EmptyState } from '../emptyState';
import { Spinner } from '../spinner';
import { CypressI } from 'interfaces/cypress';

const SimpleTable = <T,>({
	hideRowActions = false,
	...props
}: SimpleTableProps<T> & CypressI): JSX.Element => {
	const actionsByRow = new Map<T, RowOptions<T>[]>();
	if (!hideRowActions && props.rowActions) {
		for (const row of props.rows ?? []) {
			const actions = props.rowActions(row);
			if (actions.length) actionsByRow.set(row, actions);
		}
	}
	const columnsData = actionsByRow.size
		? props.columns.concat({
				header: 'Actions',
				content: (row) => {
					const actions = actionsByRow.get(row);
					return actions ? (
						<Dropdown
							buttonLabel="Row actions"
							buttonContent={<EllipsisVerticalIcon className="h-6 w-6" />}
							showChevronDownIcon={false}
							items={actions.map((action) => ({
								...action,
								onClick: () => action.onClick(row),
							}))}
						/>
					) : null;
				},
			})
		: props.columns;

	return (
		<>
			{props.rows ? (
				props.rows.length > 0 ? (
					<div className="relative overflow-x-auto scroll-custom shadow-md sm:rounded-lg border border-dark-10">
						{/* Table Container */}
						<table
							data-cy={props.dataCY}
							className="w-full text-sm text-left text-gray-500 dark:text-gray-400"
						>
							{/* Header columns */}
							<thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
								<tr>
									{columnsData.map((column) => {
										return (
											<th
												key={`table-header-${column.header}`}
												scope="col"
												className="px-6 py-3"
											>
												{column.leftIcon && <>{column.leftIcon}</>}
												{column.header}
												{column.rightIcon && <>{column.rightIcon}</>}
											</th>
										);
									})}
								</tr>
							</thead>

							{/* Content Rows */}
							<tbody>
								{props.rows.map((row, index) => {
									return (
										<tr
											key={`table-row-${index}`}
											className={clsx(
												'bg-white border-t border-dark-10 dark:bg-gray-800 dark:border-gray-700',
												'hover:bg-gray-50 dark:hover:bg-gray-600'
											)}
										>
											{columnsData.map((column, index) => {
												return (
													<td
														key={`table-row-item-${column.header}-${index}`}
														className="px-6 py-4"
													>
														{column.content(row)}
													</td>
												);
											})}
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				) : (
					<EmptyState dataCY={`table-emptyState-${props.dataCY}`} />
				)
			) : (
				<div className="w-full mt-40 flex justify-center items-center">
					<Spinner
						dataCY={`table-spinner-${props.dataCY}`}
						type="loadingPage"
					/>
				</div>
			)}
		</>
	);
};

export default SimpleTable;
