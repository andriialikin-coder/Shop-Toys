'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Product } from '@/lib/types';
import OrderModal from './OrderModal';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const formattedPrice = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    minimumFractionDigits: 0,
  }).format(product.price);

  return (
    <>
      <article className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 border border-cream-100 flex flex-col">
        {/* Зображення */}
        <div className="relative aspect-square bg-cream-100 overflow-hidden">
          {product.image_url && !imgError ? (
            <Image
              src={product.image_url}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-5xl select-none">🧸</span>
            </div>
          )}

          {!product.is_available && (
            <div className="absolute inset-0 bg-cream-50/70 flex items-center justify-center">
              <span className="text-sm font-medium text-stone-500 bg-white/90 px-3 py-1 rounded-full">
                Немає в наявності
              </span>
            </div>
          )}
        </div>

        {/* Контент */}
        <div className="p-4 flex flex-col flex-1 gap-2">
          <h2 className="font-serif text-lg font-semibold text-stone-800 leading-snug line-clamp-2">
            {product.title}
          </h2>

          {product.description && (
            <p className="text-sm text-stone-500 leading-relaxed line-clamp-2 flex-1">
              {product.description}
            </p>
          )}

          <div className="flex items-center justify-between mt-2 gap-2">
            <span className="text-lg font-semibold text-stone-800">
              {formattedPrice}
            </span>

            <button
              onClick={() => setIsModalOpen(true)}
              disabled={!product.is_available}
              className="px-4 py-2 bg-cream-300 hover:bg-cream-400 disabled:bg-stone-100 disabled:text-stone-400 disabled:cursor-not-allowed text-stone-800 text-sm font-medium rounded-xl transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-400"
              aria-label={`Замовити ${product.title}`}
            >
              Замовити
            </button>
          </div>
        </div>
      </article>

      {isModalOpen && (
        <OrderModal
          product={product}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
