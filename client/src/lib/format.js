export const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export const faNum = (value) =>
  String(value ?? '').replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);

export const toman = (value) => faNum(Number(value || 0).toLocaleString('en-US'));

export const priceLabel = (value) => `${toman(value)} تومان`;

export const faDate = (value) => {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(value));
  } catch {
    return '—';
  }
};

export const faDateTime = (value) => {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(value));
  } catch {
    return '—';
  }
};

export const faShortDate = (value) => {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric' }).format(
      new Date(value),
    );
  } catch {
    return '—';
  }
};

export const digitsOnly = (value) => String(value || '').replace(/[^\d۰-۹]/g, '').replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
