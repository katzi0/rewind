import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { StockItem } from '../core/models';

interface RentOutState {
  isOpen: boolean;
  items: StockItem[];
  open: (items: StockItem[]) => void;
  close: () => void;
}

const RentOutContext = createContext<RentOutState | null>(null);

export function RentOutProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<StockItem[]>([]);

  const open = useCallback((next: StockItem[]) => {
    setItems(next);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo(() => ({ isOpen, items, open, close }), [isOpen, items, open, close]);
  return <RentOutContext.Provider value={value}>{children}</RentOutContext.Provider>;
}

export function useRentOut(): RentOutState {
  const state = useContext(RentOutContext);
  if (!state) throw new Error('useRentOut() needs a <RentOutProvider>');
  return state;
}
