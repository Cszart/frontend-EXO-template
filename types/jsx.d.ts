import type { JSX as ReactJSX } from 'react';

declare global {
	namespace JSX {
		type Element = ReactJSX.Element;
		// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- Keep JSX open to custom elements.
		interface IntrinsicElements extends ReactJSX.IntrinsicElements {}
	}
}
