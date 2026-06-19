'use client';

import { useEffect, useRef, useState } from 'react';
import type { Product } from '@/lib/types';

interface OrderModalProps {
  product: Product;
  onClose: () => void;
}

type FormState = 'idle' | 'loading' | 'success' | 'error';

export default function OrderModal({ product, onClose }: OrderModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);

  // Закрити по Escape та заблокувати прокрутку body
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedPhone) {
      setErrorMsg("Будь ласка, заповніть всі поля.");
      return;
    }
    if (!/^\+?[0-9\s\-()]{7,15}$/.test(trimmedPhone)) {
      setErrorMsg("Введіть коректний номер телефону.");
      return;
    }

    setFormState('loading');
    setErrorMsg('');

    try {
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: product.id,
          product_title: product.title,
          customer_name: trimmedName,
          customer_phone: trimmedPhone,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? 'Помилка сервера');
      }

      setFormState('success');
    } catch (err) {
      setFormState('error');
      setErrorMsg(err instanceof Error ? err.message : 'Щось пішло не так');
    }
  };

  const formattedPrice = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    minimumFractionDigits: 0,
  }).format(product.price);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop bg-stone-900/40 animate-fade-in"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-md bg-cream-50 rounded-3xl shadow-xl border border-cream-200 p-6 animate-slide-up"
      >
        {/* Кнопка закриття */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-stone-400 hover:text-stone-700 hover:bg-cream-100 transition-colors"
          aria-label="Закрити"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>

        {formState === 'success' ? (
          /* Стан: успіх */
          <div className="text-center py-6 flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-3xl">
              🎉
            </div>
            <h2 className="font-serif text-2xl font-semibold text-stone-800">
              Дякуємо!
            </h2>
            <p className="text-stone-500 text-sm leading-relaxed">
              Ваше замовлення прийнято. Ми зв'яжемося з вами найближчим часом.
            </p>
            <button
              onClick={onClose}
              className="mt-2 px-6 py-2.5 bg-cream-300 hover:bg-cream-400 text-stone-800 text-sm font-medium rounded-xl transition-colors"
            >
              Закрити
            </button>
          </div>
        ) : (
          /* Форма */
          <>
            <div className="mb-5">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-1">Замовлення</p>
              <h2
                id="modal-title"
                className="font-serif text-xl font-semibold text-stone-800 leading-snug"
              >
                {product.title}
              </h2>
              <p className="text-cream-500 font-medium mt-1">{formattedPrice}</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="customer-name" className="text-sm font-medium text-stone-600">
                  Ваше ім'я
                </label>
                <input
                  id="customer-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Наприклад: Олена"
                  className="w-full px-4 py-3 bg-white border border-cream-200 rounded-xl text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-cream-300 transition-shadow text-sm"
                  required
                  autoComplete="name"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="customer-phone" className="text-sm font-medium text-stone-600">
                  Номер телефону
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+380 00 000 00 00"
                  className="w-full px-4 py-3 bg-white border border-cream-200 rounded-xl text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-cream-300 transition-shadow text-sm"
                  required
                  autoComplete="tel"
                />
              </div>

              {errorMsg && (
                <p className="text-sm text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={formState === 'loading'}
                className="w-full py-3 bg-stone-800 hover:bg-stone-700 disabled:bg-stone-300 text-cream-50 font-medium rounded-xl transition-colors duration-200 text-sm flex items-center justify-center gap-2"
              >
                {formState === 'loading' ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Відправляємо...
                  </>
                ) : (
                  'Підтвердити замовлення'
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
