export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id serial PRIMARY KEY,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'customer',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  image_url text,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS vehicle_brands (
  id serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL
);

CREATE TABLE IF NOT EXISTS vehicle_models (
  id serial PRIMARY KEY,
  brand_id int NOT NULL REFERENCES vehicle_brands(id) ON DELETE CASCADE,
  name text NOT NULL,
  years jsonb NOT NULL DEFAULT '[]',
  trims jsonb NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS products (
  id serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  category_id int REFERENCES categories(id) ON DELETE SET NULL,
  sku text,
  price int NOT NULL,
  discount_price int,
  stock int NOT NULL DEFAULT 0,
  rating numeric(2,1) NOT NULL DEFAULT 5,
  review_count int NOT NULL DEFAULT 0,
  sold_count int NOT NULL DEFAULT 0,
  short_description text,
  description text,
  specs jsonb NOT NULL DEFAULT '[]',
  features jsonb NOT NULL DEFAULT '[]',
  cluster_type text,
  is_featured boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_images (
  id serial PRIMARY KEY,
  product_id int NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url text NOT NULL,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS product_compatibility (
  id serial PRIMARY KEY,
  product_id int NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  model_id int NOT NULL REFERENCES vehicle_models(id) ON DELETE CASCADE,
  year_from int,
  year_to int,
  trim text,
  notes text
);

CREATE TABLE IF NOT EXISTS reviews (
  id serial PRIMARY KEY,
  product_id int NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id int REFERENCES users(id) ON DELETE SET NULL,
  author_name text,
  rating int NOT NULL DEFAULT 5,
  comment text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_questions (
  id serial PRIMARY KEY,
  product_id int NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id int REFERENCES users(id) ON DELETE SET NULL,
  author_name text,
  question text NOT NULL,
  answer text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS wishlist (
  id serial PRIMARY KEY,
  user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id int NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS cart_items (
  id serial PRIMARY KEY,
  user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id int NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity int NOT NULL DEFAULT 1,
  UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS addresses (
  id serial PRIMARY KEY,
  user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'آدرس اصلی',
  receiver text NOT NULL,
  phone text NOT NULL,
  province text NOT NULL,
  city text NOT NULL,
  address text NOT NULL,
  postal_code text,
  is_default boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS orders (
  id serial PRIMARY KEY,
  code text UNIQUE NOT NULL,
  user_id int REFERENCES users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'awaiting_payment',
  payment_method text NOT NULL DEFAULT 'gateway',
  payment_status text NOT NULL DEFAULT 'unpaid',
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  province text NOT NULL,
  city text NOT NULL,
  address text NOT NULL,
  postal_code text,
  note text,
  tracking_code text,
  admin_note text,
  subtotal int NOT NULL DEFAULT 0,
  discount_total int NOT NULL DEFAULT 0,
  shipping_cost int NOT NULL DEFAULT 0,
  total int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id serial PRIMARY KEY,
  order_id int NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id int,
  name text NOT NULL,
  price int NOT NULL,
  quantity int NOT NULL,
  image_url text
);

CREATE TABLE IF NOT EXISTS hero_slides (
  id serial PRIMARY KEY,
  eyebrow text,
  title text NOT NULL,
  title_accent text,
  description text,
  cta_text text,
  cta_link text,
  image_url text,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS promotional_banners (
  id serial PRIMARY KEY,
  badge_text text,
  title text NOT NULL,
  description text,
  cta_text text,
  cta_link text,
  image_url text,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id serial PRIMARY KEY,
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL
);

CREATE INDEX IF NOT EXISTS products_category_idx ON products(category_id);
CREATE INDEX IF NOT EXISTS products_price_idx ON products(price);
CREATE INDEX IF NOT EXISTS compatibility_model_idx ON product_compatibility(model_id);
CREATE INDEX IF NOT EXISTS orders_user_idx ON orders(user_id);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items(order_id);
`;
