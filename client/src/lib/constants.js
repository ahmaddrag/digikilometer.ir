export const ORDER_STATUS = {
  awaiting_payment: { label: 'در انتظار پرداخت', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  paid: { label: 'پرداخت شده', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  processing: { label: 'در حال پردازش', className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  shipped: { label: 'ارسال شده', className: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  completed: { label: 'تکمیل شده', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: 'لغو شده', className: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export const PAYMENT_STATUS = {
  unpaid: { label: 'پرداخت نشده', className: 'bg-surface text-muted border-line' },
  paid: { label: 'پرداخت شده', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  refunded: { label: 'بازگشت وجه', className: 'bg-amber-50 text-amber-700 border-amber-200' },
};

export const REVIEW_STATUS = {
  pending: { label: 'در انتظار تأیید', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  approved: { label: 'تأیید شده', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rejected: { label: 'رد شده', className: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export const PROVINCES = [
  'تهران', 'البرز', 'اصفهان', 'فارس', 'خراسان رضوی', 'آذربایجان شرقی', 'آذربایجان غربی',
  'خوزستان', 'مازندران', 'گیلان', 'کرمان', 'قم', 'یزد', 'کرمانشاه', 'هرمزگان', 'مرکزی',
  'همدان', 'گلستان', 'سیستان و بلوچستان', 'اردبیل', 'قزوین', 'زنجان', 'بوشهر',
  'کردستان', 'لرستان', 'چهارمحال و بختیاری', 'خراسان شمالی', 'خراسان جنوبی',
  'سمنان', 'ایلام', 'کهگیلویه و بویراحمد',
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'bestselling', label: 'پرفروش‌ترین' },
  { value: 'price_asc', label: 'ارزان‌ترین' },
  { value: 'price_desc', label: 'گران‌ترین' },
  { value: 'popular', label: 'محبوب‌ترین' },
];
