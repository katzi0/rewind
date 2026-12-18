import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Customer } from '../core/models';

interface CustomersState {
  newCardOpen: boolean;
  /** Bumped whenever a customer is created or changed, so lists can reload. */
  version: number;
  lastCreated: Customer | null;
  openNewCard: () => void;
  closeNewCard: () => void;
  created: (customer: Customer) => void;
  changed: () => void;
  clearLastCreated: () => void;
}

const CustomersContext = createContext<CustomersState | null>(null);

export function CustomersProvider({ children }: { children: ReactNode }) {
  const [newCardOpen, setNewCardOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const [lastCreated, setLastCreated] = useState<Customer | null>(null);

  const openNewCard = useCallback(() => setNewCardOpen(true), []);
  const closeNewCard = useCallback(() => setNewCardOpen(false), []);
  const changed = useCallback(() => setVersion((v) => v + 1), []);
  const created = useCallback(
    (customer: Customer) => {
      setLastCreated(customer);
      changed();
    },
    [changed],
  );
  const clearLastCreated = useCallback(() => setLastCreated(null), []);

  const value = useMemo(
    () => ({ newCardOpen, version, lastCreated, openNewCard, closeNewCard, created, changed, clearLastCreated }),
    [newCardOpen, version, lastCreated, openNewCard, closeNewCard, created, changed, clearLastCreated],
  );
  return <CustomersContext.Provider value={value}>{children}</CustomersContext.Provider>;
}

export function useCustomers(): CustomersState {
  const state = useContext(CustomersContext);
  if (!state) throw new Error('useCustomers() needs a <CustomersProvider>');
  return state;
}
