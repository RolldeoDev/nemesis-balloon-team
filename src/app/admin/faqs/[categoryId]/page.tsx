// ========================================
// Salt Lake Soaring - FAQ Questions Admin Page
// ========================================

import { notFound } from 'next/navigation';
import { getFAQCategory } from '@/lib/services/faq';
import FAQQuestionsClient from './FAQQuestionsClient';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ categoryId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { categoryId } = await params;
  const category = await getFAQCategory(categoryId);
  return { title: category ? `${category.name} Questions` : 'FAQ Questions' };
}

export default async function FAQQuestionsPage({ params }: Props) {
  const { categoryId } = await params;
  const category = await getFAQCategory(categoryId);
  if (!category) notFound();
  return <FAQQuestionsClient category={category} />;
}
