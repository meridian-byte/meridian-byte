import { Metadata } from 'next';
import { PageCallback } from '@repo/ui';

export const metadata: Metadata = {
  title: 'Callback',
};

export default function AuthCallbackPage() {
  return <PageCallback />;
}
