export type Product = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
};

export type Order = {
  id: string;
  product_id: string;
  customer_name: string;
  customer_phone: string;
  status: 'new' | 'processing' | 'done' | 'cancelled';
  created_at: string;
  products?: Pick<Product, 'title' | 'price'>;
};

export type OrderInsert = {
  product_id: string;
  customer_name: string;
  customer_phone: string;
};
