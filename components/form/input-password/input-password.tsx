import { useState } from 'react';
import type { JSX } from 'react';
import type { FieldValues } from 'react-hook-form';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/20/solid';
import { Input, type FormInputProps } from '../input/input';

export default function InputPassword<T extends FieldValues>(
	props: FormInputProps<T>
): JSX.Element {
	const [visible, setVisible] = useState(false);
	const Icon = visible ? EyeSlashIcon : EyeIcon;

	return (
		<Input
			{...props}
			type={visible ? 'text' : 'password'}
			iconRight={<Icon aria-hidden="true" className="h-5 w-5 text-dark-80" />}
			rightLabel={visible ? 'Hide password' : 'Show password'}
			rightClick={() => setVisible((wasVisible) => !wasVisible)}
		/>
	);
}
