import { createClient } from '@supabase/supabase-js';
import type { Product } from '@/lib/types';
import ProductCard from './components/ProductCard';

async function getProducts(): Promise<Product[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.warn('Supabase env vars not set — showing empty catalog');
    return [];
  }

  const supabase = createClient(url, key);

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Помилка завантаження товарів:', error.message);
    return [];
  }

  return data ?? [];
}

export const revalidate = 60; // ISR: оновлення кожну хвилину

export default async function HomePage() {
  const products = await getProducts();
  const available = products.filter((p) => p.is_available);
  const unavailable = products.filter((p) => !p.is_available);
  const sorted = [...available, ...unavailable];

  return (
    <main className="min-h-screen bg-cream-50">
      {/* Hero */}
      <header className="text-center px-4 pt-16 pb-12">
        <p className="text-cream-400 text-sm tracking-[0.2em] uppercase mb-3 font-medium">
          Ручна робота з любов'ю
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-stone-800 leading-tight mb-4">
          В'язані іграшки
        </h1>
        <p className="text-stone-500 text-base max-w-md mx-auto leading-relaxed">
          Кожна іграшка — унікальна та зроблена вручну. Натуральні матеріали,
          безпечні барвники, ідеально для дітей та в подарунок.
        </p>
        <div className="mt-6 w-12 h-px bg-cream-300 mx-auto" />
      </header>

      {/* Галерея */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        {sorted.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-6xl mb-4">🧶</p>
            <p className="text-stone-400 text-lg">Товари з'являться зовсім скоро</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sorted.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-cream-200 py-8 text-center">
        <p className="text-stone-400 text-sm">
          © {new Date().getFullYear()} В'язані іграшки ручної роботи
        </p>
      </footer>
    </main>
  );
}
