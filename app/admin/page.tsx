'use client';

import { createClient } from '@supabase/supabase-js';
import { useState, useEffect, useCallback } from 'react';
import type { Order, Product } from '@/lib/types';

// ───────── Supabase singleton ─────────
function makeClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

const supabase = makeClient();

// ───────── Статусні бейджики ─────────
const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  new:        { label: 'Нове',       color: 'bg-blue-100 text-blue-700' },
  processing: { label: 'В роботі',  color: 'bg-yellow-100 text-yellow-700' },
  done:       { label: 'Виконано',  color: 'bg-green-100 text-green-700' },
  cancelled:  { label: 'Скасовано', color: 'bg-red-100 text-red-700' },
};

// ───────── Форма логіну ─────────
function LoginForm({ client, onLogin }: { client: ReturnType<typeof createClient>; onLogin: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) setError('Невірний email або пароль');
    else onLogin();
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-sm border border-cream-200 p-8">
        <div className="text-center mb-8">
          <p className="text-3xl mb-2">🔐</p>
          <h1 className="font-serif text-2xl font-semibold text-stone-800">Адмін-панель</h1>
          <p className="text-stone-400 text-sm mt-1">Тільки для власника крамниці</p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-4 py-3 border border-cream-200 rounded-xl text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-cream-300 text-sm bg-cream-50"
            required />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="Пароль"
            className="w-full px-4 py-3 border border-cream-200 rounded-xl text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-cream-300 text-sm bg-cream-50"
            required />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full py-3 bg-stone-800 hover:bg-stone-700 disabled:bg-stone-300 text-cream-50 font-medium rounded-xl transition-colors text-sm">
            {loading ? 'Входимо...' : 'Увійти'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ───────── Форма додавання товару ─────────
function AddProductForm({ client, onAdded }: { client: ReturnType<typeof createClient>; onAdded: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price) return;
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      let imageUrl: string | null = null;

      if (file) {
        const ext = file.name.split('.').pop();
        const filename = `${Date.now()}.${ext}`;
        const { error: uploadError } = await client.storage
          .from('products')
          .upload(filename, file, { upsert: false });
        if (uploadError) throw new Error('Помилка завантаження зображення');
        const { data: urlData } = client.storage.from('products').getPublicUrl(filename);
        imageUrl = urlData.publicUrl;
      }

      const { error: insertError } = await client.from('products').insert({
        title: title.trim(),
        description: description.trim() || null,
        price: parseFloat(price),
        image_url: imageUrl,
      });
      if (insertError) throw new Error(insertError.message);

      setTitle(''); setDescription(''); setPrice(''); setFile(null);
      setSuccess(true);
      onAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Помилка');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="bg-white rounded-2xl border border-cream-200 p-6">
      <h2 className="font-serif text-xl font-semibold text-stone-800 mb-5">➕ Додати товар</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-stone-600 mb-1.5">Назва *</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="Наприклад: Зайчик в'язаний"
            className="w-full px-4 py-2.5 border border-cream-200 rounded-xl text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-cream-300 text-sm"
            required />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-stone-600 mb-1.5">Опис</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Короткий опис іграшки..." rows={3}
            className="w-full px-4 py-2.5 border border-cream-200 rounded-xl text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-cream-300 text-sm resize-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1.5">Ціна (грн) *</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)}
            placeholder="350" min="0" step="0.01"
            className="w-full px-4 py-2.5 border border-cream-200 rounded-xl text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-cream-300 text-sm"
            required />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1.5">Фото</label>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm text-stone-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-cream-100 file:text-stone-700 hover:file:bg-cream-200 cursor-pointer" />
        </div>
        {error   && <p className="sm:col-span-2 text-sm text-red-500">{error}</p>}
        {success && <p className="sm:col-span-2 text-sm text-green-600">✅ Товар додано!</p>}
        <div className="sm:col-span-2">
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 bg-stone-800 hover:bg-stone-700 disabled:bg-stone-300 text-cream-50 font-medium rounded-xl transition-colors text-sm">
            {loading ? 'Зберігаємо...' : 'Зберегти товар'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ───────── Адмін-дашборд (тільки коли supabase налаштовано) ─────────
function AdminDashboard({ client }: { client: ReturnType<typeof createClient> }) {
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const [orders, setOrders] = useState<(Order & { products: Pick<Product, 'title' | 'price'> | null })[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'products'>('orders');

  useEffect(() => {
    client.auth.getSession().then(({ data }) => setIsAuthed(!!data.session));
    const { data: { subscription } } = client.auth.onAuthStateChange((_e, session) => setIsAuthed(!!session));
    return () => subscription.unsubscribe();
  }, [client]);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    const { data } = await client
      .from('orders')
      .select('*, products(title, price)')
      .order('created_at', { ascending: false });
    setOrders((data as typeof orders) ?? []);
    setOrdersLoading(false);
  }, [client]);

  useEffect(() => { if (isAuthed) fetchOrders(); }, [isAuthed, fetchOrders]);

  const updateStatus = async (id: string, status: string) => {
    await client.from('orders').update({ status }).eq('id', id);
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: status as Order['status'] } : o)));
  };

  if (isAuthed === null) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cream-300 border-t-stone-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthed) return <LoginForm client={client} onLogin={() => setIsAuthed(true)} />;

  return (
    <div className="min-h-screen bg-cream-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-cream-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-xl font-semibold text-stone-800">🧸 Адмін-панель</h1>
          <p className="text-stone-400 text-xs mt-0.5">Управління крамницею</p>
        </div>
        <button onClick={() => client.auth.signOut()}
          className="text-sm text-stone-500 hover:text-stone-800 transition-colors px-3 py-1.5 rounded-lg hover:bg-cream-100">
          Вийти →
        </button>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-6">
          {(['orders', 'products'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                activeTab === tab ? 'bg-stone-800 text-cream-50' : 'bg-white text-stone-600 hover:bg-cream-100 border border-cream-200'
              }`}>
              {tab === 'orders' ? '📋 Замовлення' : '📦 Товари'}
            </button>
          ))}
        </div>

        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-cream-100 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-stone-800">Замовлення</h2>
              <button onClick={fetchOrders} className="text-xs text-stone-400 hover:text-stone-600 transition-colors">↻ Оновити</button>
            </div>
            {ordersLoading ? (
              <div className="py-16 text-center text-stone-400">Завантаження...</div>
            ) : orders.length === 0 ? (
              <div className="py-16 text-center"><p className="text-3xl mb-2">📭</p><p className="text-stone-400">Замовлень ще немає</p></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-cream-50 text-stone-500 text-xs uppercase tracking-wider">
                    <tr>{['Дата', 'Товар', 'Клієнт', 'Телефон', 'Статус', 'Дія'].map((h) => (
                      <th key={h} className="text-left px-4 py-3 font-medium whitespace-nowrap">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {orders.map((order) => {
                      const st = STATUS_LABELS[order.status] ?? { label: order.status, color: 'bg-gray-100 text-gray-700' };
                      const date = new Date(order.created_at).toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: '2-digit' });
                      return (
                        <tr key={order.id} className="hover:bg-cream-50 transition-colors">
                          <td className="px-4 py-3 text-stone-400 whitespace-nowrap">{date}</td>
                          <td className="px-4 py-3 text-stone-700 font-medium max-w-[180px] truncate">{order.products?.title ?? '—'}</td>
                          <td className="px-4 py-3 text-stone-700">{order.customer_name}</td>
                          <td className="px-4 py-3 text-stone-500">{order.customer_phone}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${st.color}`}>{st.label}</span>
                          </td>
                          <td className="px-4 py-3">
                            <select value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)}
                              className="text-xs border border-cream-200 rounded-lg px-2 py-1 bg-white text-stone-700 focus:outline-none focus:ring-1 focus:ring-cream-300">
                              <option value="new">Нове</option>
                              <option value="processing">В роботі</option>
                              <option value="done">Виконано</option>
                              <option value="cancelled">Скасовано</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {activeTab === 'products' && <AddProductForm client={client} onAdded={() => {}} />}
      </div>
    </div>
  );
}

// ───────── Entry point ─────────
export default function AdminPage() {
  if (!supabase) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center p-4">
        <div className="max-w-md text-center bg-white rounded-3xl border border-cream-200 p-8 shadow-sm">
          <p className="text-4xl mb-4">⚙️</p>
          <h1 className="font-serif text-xl font-semibold text-stone-800 mb-2">Налаштування відсутні</h1>
          <p className="text-stone-500 text-sm leading-relaxed">
            Створіть файл <code className="bg-cream-100 px-1.5 py-0.5 rounded text-xs font-mono">.env.local</code> з ключами Supabase:
          </p>
          <pre className="mt-4 text-left text-xs bg-stone-800 text-green-300 rounded-xl p-4 overflow-auto whitespace-pre-wrap">
{`NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...`}
          </pre>
        </div>
      </div>
    );
  }
  return <AdminDashboard client={supabase} />;
}

