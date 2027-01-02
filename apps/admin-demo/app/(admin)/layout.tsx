import type { ReactNode } from 'react';
import { readServerPreference } from '../../lib/server-theme';
import { DemoShell } from '../demo-shell';

export default async function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
	const preference = await readServerPreference();

	return <DemoShell preference={preference}>{children}</DemoShell>;
}
