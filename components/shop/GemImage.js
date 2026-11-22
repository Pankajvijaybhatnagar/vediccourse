import { PLANETS } from '@/lib/shop/products';
import styles from './shop.module.css';

// Product photo, or a drawn cabochon in the stone's tint when no free photo was available.
export default function GemImage({ product, className = '', alt = '', priority = false }) {
  if (product.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={product.image} alt={alt} className={`${styles.gemImg} ${className}`} loading={priority ? 'eager' : 'lazy'} decoding="async" />
    );
  }
  const tint = product.tint || PLANETS[product.planets[0]].color;
  return (
    <div className={`${styles.gemImg} ${styles.gemDrawn} ${className}`} role="img" aria-label={alt}>
      <span style={{ '--tint': tint }} />
    </div>
  );
}
