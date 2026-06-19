-- ============================================================
-- Shop Toys — Supabase Schema + RLS
-- Виконайте у Supabase SQL Editor
-- ============================================================

-- -----------------------------------------------
-- Розширення
-- -----------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------
-- Таблиця: products
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        text NOT NULL,
  description  text,
  price        numeric(10, 2) NOT NULL DEFAULT 0,
  image_url    text,
  is_available boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------
-- Таблиця: orders
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id             uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id     uuid NOT NULL REFERENCES public.products(id) ON DELETE SET NULL,
  customer_name  text NOT NULL,
  customer_phone text NOT NULL,
  status         text NOT NULL DEFAULT 'new',
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------
-- Увімкнути RLS
-- -----------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders   ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------
-- Політики RLS — products
-- -----------------------------------------------

-- Читати товари може будь-хто (публічна галерея)
CREATE POLICY "products_select_public"
  ON public.products
  FOR SELECT
  TO public
  USING (true);

-- INSERT / UPDATE / DELETE — тільки авторизований адмін
CREATE POLICY "products_insert_auth"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "products_update_auth"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "products_delete_auth"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (true);

-- -----------------------------------------------
-- Політики RLS — orders
-- -----------------------------------------------

-- Будь-хто може залишити заявку
CREATE POLICY "orders_insert_public"
  ON public.orders
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Читати/змінювати замовлення може тільки адмін
CREATE POLICY "orders_select_auth"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "orders_update_auth"
  ON public.orders
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- -----------------------------------------------
-- Supabase Storage bucket для зображень
-- -----------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

-- Публічне читання файлів з bucket
CREATE POLICY "storage_public_read"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'products');

-- Тільки адмін може завантажувати
CREATE POLICY "storage_auth_upload"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'products');

CREATE POLICY "storage_auth_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'products');
