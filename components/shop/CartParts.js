'use client';

import { useLang } from '@/lib/i18n';
import { ADDONS, FORMS, GRADES, SHIPPING_FREE_ABOVE, formatINR } from '@/lib/shop/products';
import styles from './shop.module.css';

export function LineMeta({ line }) {
  const { t } = useLang();
  const unit = line.product?.unit || line.unit;
  const grade = GRADES.find((g) => g.id === line.grade);
  const form = FORMS.find((f) => f.id === line.form);
  return (
    <small className={styles.lineMeta}>
      {grade && t(grade.label)} · {line.weight} {unit === 'carat' ? t({ en: 'ct', hi: 'कैरेट' }) : t({ en: 'ratti', hi: 'रत्ती' })} · {form && t(form.label)}
      {line.addons?.length > 0 && ' · ' + line.addons.map((id) => t(ADDONS.find((a) => a.id === id)?.label)).join(', ')}
    </small>
  );
}

export function Summary({ totals, children }) {
  const { t } = useLang();
  const remaining = SHIPPING_FREE_ABOVE - totals.subtotal;
  return (
    <aside className={styles.summary}>
      <h2>{t({ en: 'Order summary', hi: 'ऑर्डर सारांश' })}</h2>
      <dl>
        <div>
          <dt>{t({ en: 'Subtotal', hi: 'उप-योग' })}</dt>
          <dd>{formatINR(totals.subtotal)}</dd>
        </div>
        <div>
          <dt>{t({ en: 'Shipping', hi: 'डिलीवरी' })}</dt>
          <dd>{totals.shipping ? formatINR(totals.shipping) : t({ en: 'Free', hi: 'निःशुल्क' })}</dd>
        </div>
        <div className={styles.sumTotal}>
          <dt>{t({ en: 'Total', hi: 'कुल' })}</dt>
          <dd>{formatINR(totals.total)}</dd>
        </div>
      </dl>
      {remaining > 0 && totals.subtotal > 0 && (
        <p className={styles.small}>
          {t({ en: `Add ${formatINR(remaining)} more for free shipping.`, hi: `मुफ़्त डिलीवरी के लिए ${formatINR(remaining)} और जोड़ें।` })}
        </p>
      )}
      <p className={styles.small}>
        {t({ en: 'Prices include GST.', hi: 'मूल्य में GST शामिल है।' })}
        {totals.confirmed === false && ' ' + t({ en: 'Final prices are confirmed when you place the order.', hi: 'अंतिम मूल्य ऑर्डर करते समय पुष्ट होंगे।' })}
      </p>
      {children}
    </aside>
  );
}
