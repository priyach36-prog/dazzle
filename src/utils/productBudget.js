export const PRODUCT_BUDGET_RANGES = [
  { value: 'under-50k', label: 'Under ₹50,000', note: 'Easy everyday pieces' },
  { value: '50k-100k', label: '₹50,000 – ₹1,00,000', note: 'Solitaire & occasion styles' },
  { value: '100k-200k', label: '₹1,00,000 – ₹2,00,000', note: 'Statement jewellery' },
  { value: 'above-200k', label: 'Above ₹2,00,000', note: 'Exceptional centre stones' },
  { value: 'custom-quote', label: 'Custom quote', note: 'Made-to-order commissions' },
];

export function getProductBudgetBucket(item) {
  const value = Number(item?.priceValue);

  if (!Number.isFinite(value) || value <= 0) return 'custom-quote';
  if (value < 50000) return 'under-50k';
  if (value <= 100000) return '50k-100k';
  if (value <= 200000) return '100k-200k';

  return 'above-200k';
}
