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
  // Products added from the admin panel are not in the local catalogue: ProductDetail loads them
  // from GET /shop/products?slug=… and shows "not found" itself when the server does not know them.
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) notFound();
  return <ProductDetail slug={slug} />;
}
