import type { JSX } from 'react';
import type { FieldValues } from 'react-hook-form';
import { Input, type FormInputProps } from '../input/input';

export function InputEmail<T extends FieldValues>({
	rules,
	...props
}: FormInputProps<T>): JSX.Element {
	return (
		<Input
			{...props}
			type="email"
			rules={{
				validate: (value) =>
					!value ||
					(typeof value === 'string' &&
						/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
					'Enter a valid email address.',
				...rules,
			}}
		/>
	);
}
