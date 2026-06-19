import { createClient } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { product_id, product_title, customer_name, customer_phone } = body;

    // Валідація вхідних даних
    if (!product_id || !customer_name?.trim() || !customer_phone?.trim()) {
      return NextResponse.json(
        { error: 'Відсутні обов\'язкові поля' },
        { status: 400 }
      );
    }

    // Supabase-клієнт (server-side)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Записати замовлення в БД
    const { error: dbError } = await supabase.from('orders').insert({
      product_id,
      customer_name: customer_name.trim(),
      customer_phone: customer_phone.trim(),
      status: 'new',
    });

    if (dbError) {
      console.error('[order] DB error:', dbError);
      return NextResponse.json(
        { error: 'Помилка збереження замовлення' },
        { status: 500 }
      );
    }

    // Telegram-сповіщення
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId   = process.env.TELEGRAM_CHAT_ID;

    if (botToken && chatId) {
      const message = [
        '🔥 *Нове замовлення!*',
        '',
        `🧸 *Товар:* ${product_title ?? product_id}`,
        `👤 *Клієнт:* ${customer_name.trim()}`,
        `📞 *Телефон:* ${customer_phone.trim()}`,
      ].join('\n');

      const telegramRes = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: 'Markdown',
          }),
        }
      );

      if (!telegramRes.ok) {
        // Логуємо, але не повертаємо помилку клієнту — замовлення вже збережено
        console.warn('[order] Telegram notification failed:', await telegramRes.text());
      }
    } else {
      console.warn('[order] TELEGRAM_BOT_TOKEN або TELEGRAM_CHAT_ID не задані');
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error('[order] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Внутрішня помилка сервера' },
      { status: 500 }
    );
  }
}
