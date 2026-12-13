import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { faNum } from '../../lib/format';
import { Stars } from '../ui';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const active = has(product.id);
  const outOfStock = Number(product.stock) <= 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    add(product);
    toast.push('محصول به سبد خرید اضافه شد.');
  };

  const handleWish = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    const res = await toggle(product.id);
    if (res.active) toast.push('به علاقه‌مندی‌ها اضافه شد.');
    else if (res.active === false) toast.push('از علاقه‌مندی‌ها حذف شد.');
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-white transition duration-300 hover:-translate-y-0.5 hover:border-line hover:shadow-lift">
      <Link to={`/product/${product.slug}`} className="relative block bg-[#F6F7F9] p-2">
        <div className="aspect-[4/3] w-full overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.04]"
          />
        </div>
        {product.discount_percent > 0 && (
          <span className="absolute right-2.5 top-2.5 rounded-md bg-brand px-2 py-0.5 text-[11px] font-bold text-white">
            ٪{faNum(product.discount_percent)}
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-x-0 bottom-0 bg-night/80 py-1 text-center text-[11px] text-white">
            ناموجود
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={handleWish}
        aria-label={active ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
        className={`absolute left-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 transition ${
          active ? 'border-brand/30 text-brand' : 'border-line text-ink/40 hover:text-brand'
        }`}
      >
        <Heart size={15} className={active ? 'fill-brand' : ''} />
      </button>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 min-h-[38px] text-[13px] font-semibold leading-[1.55] text-ink">
          <Link to={`/product/${product.slug}`} className="transition hover:text-brand">
            {product.name}
          </Link>
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5">
          <Stars rating={product.rating} />
          <span className="text-[11px] text-muted">({faNum(product.review_count)})</span>
        </div>

        <div className="mt-auto pt-2.5">
          {product.discount_price ? (
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-muted line-through">
                {faNum(Number(product.price).toLocaleString('en-US'))}
              </span>
              <span className="text-[15px] font-extrabold text-brand">
                {faNum(Number(product.final_price).toLocaleString('en-US'))}
                <span className="mr-1 text-[10px] font-medium text-muted">تومان</span>
              </span>
            </div>
          ) : (
            <span className="text-[15px] font-extrabold text-brand">
              {faNum(Number(product.final_price).toLocaleString('en-US'))}
              <span className="mr-1 text-[10px] font-medium text-muted">تومان</span>
            </span>
          )}

          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand py-2 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark active:scale-[.99] disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
          >
            <ShoppingCart size={15} />
            افزودن به سبد خرید
          </button>
        </div>
      </div>
    </article>
  );
}
