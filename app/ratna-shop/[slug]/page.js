import { notFound } from 'next/navigation';
import { PRODUCTS, getProduct, describe } from '@/lib/shop/products';
import ProductDetail from './ProductDetail';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name.en} (${product.name.hi}) — Buy Online`,
    description: describe(product).en,
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  if (!getProduct(slug)) notFound();
  return <ProductDetail slug={slug} />;
}
