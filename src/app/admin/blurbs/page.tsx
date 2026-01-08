import type { Metadata } from 'next';
import BlurbsClient from './BlurbsClient';

export const metadata: Metadata = {
  title: 'Text Blurbs | Admin',
  description: 'Manage website text content',
};

export default function BlurbsPage() {
  return <BlurbsClient />;
}
