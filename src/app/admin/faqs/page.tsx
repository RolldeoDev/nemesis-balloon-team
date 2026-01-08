// ========================================
// Salt Lake Soaring - FAQ Management Page
// ========================================

import { getFAQCategories } from '@/lib/services/faq';
import FAQCategoriesClient from './FAQCategoriesClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'FAQ Management',
};

export default async function FAQsPage() {
  const categories = await getFAQCategories();
  return <FAQCategoriesClient initialCategories={categories} />;
}
