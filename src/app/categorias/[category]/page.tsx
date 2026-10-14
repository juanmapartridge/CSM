import { redirect } from 'next/navigation';

export default async function CategoryCatchall({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  redirect(`/productos?cat=${encodeURIComponent(category)}`);
}
