import { redirect } from 'next/navigation';
import { defaultLocale } from '@/i18n';

// This layout will redirect to the default locale
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  redirect(`/${defaultLocale}`);
}
