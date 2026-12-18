export type StockKind = 'VHS film' | 'VHS series' | 'Vinyl' | 'Cassette';

export interface StockItem {
  id: string;
  kind: StockKind;
  title: string;
  by: string;
  year: number;
  inStock: number;
  out: number;
  overdue: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  memberSince: string;
  lateFee: number;
}

export interface Rental {
  date: string;
  title: string;
  kind: StockKind;
}

export interface ShopConfig {
  shopName: string;
  currency: string;
  stockColumns: Record<'title' | 'kind' | 'by' | 'year' | 'inStock' | 'out' | 'overdue', string>;
  features: { stockColumnOrder: boolean; topSellers: boolean; lateFees: boolean };
}

export interface LiveFeed {
  events: { id: number; time: string; text: string }[];
  tapesOut: number;
}

export interface TonightStats {
  total: number;
  hours: { hour: string; rentals: number }[];
}

export interface TopSellers {
  month: string;
  albums: { id: string; artist: string; title: string; year: number }[];
  sales: { stockId: string; sold: number }[];
}
