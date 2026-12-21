import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface DashHeaderItem {
  id: string;
  node: ReactNode;
  order: number;
}

export interface DashHeaderRegistry {
  /** Register or update a custom item in the topbar right area */
  register: (id: string, node: ReactNode, order?: number) => void;
  /** Remove a previously registered item by id */
  unregister: (id: string) => void;
  /** Remove all registered items */
  clear: () => void;
}

const DashHeaderItemsContext = createContext<DashHeaderItem[]>([]);
const DashHeaderRegistryContext = createContext<DashHeaderRegistry | null>(null);

export function DashHeaderProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<DashHeaderItem[]>([]);

  const register = useCallback((id: string, node: ReactNode, order = 0) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (node === null || node === undefined || node === false) {
        if (idx === -1) return prev;
        return prev.filter((item) => item.id !== id);
      }
      if (idx === -1) {
        return [...prev, { id, node, order }];
      }
      const next = [...prev];
      next[idx] = { id, node, order };
      return next;
    });
  }, []);

  const unregister = useCallback((id: string) => {
    setItems((prev) => (prev.some((item) => item.id === id) ? prev.filter((item) => item.id !== id) : prev));
  }, []);

  const clear = useCallback(() => {
    setItems((prev) => (prev.length === 0 ? prev : []));
  }, []);

  const registry = useMemo<DashHeaderRegistry>(
    () => ({ register, unregister, clear }),
    [register, unregister, clear],
  );

  return (
    <DashHeaderRegistryContext.Provider value={registry}>
      <DashHeaderItemsContext.Provider value={items}>{children}</DashHeaderItemsContext.Provider>
    </DashHeaderRegistryContext.Provider>
  );
}

/**
 * Imperative hook to register/unregister items in the Dash topbar right area.
 */
export function useDashHeaderRegistry(): DashHeaderRegistry {
  const ctx = useContext(DashHeaderRegistryContext);
  if (!ctx) {
    return {
      register: () => {},
      unregister: () => {},
      clear: () => {},
    };
  }
  return ctx;
}

/**
 * Declarative hook: register a ReactNode into the Dash topbar right area.
 * Automatically updates when `node` changes and cleans up on unmount.
 *
 * Example:
 * ```tsx
 * useDashHeaderRight(<button onClick={onAdd}>+ Tạo mới</button>);
 * ```
 */
export function useDashHeaderRight(
  node: ReactNode,
  options?: { id?: string; order?: number },
): void {
  const autoId = useId();
  const id = options?.id ?? autoId;
  const order = options?.order ?? 0;
  const registry = useContext(DashHeaderRegistryContext);
  const idRef = useRef(id);

  useEffect(() => {
    if (!registry) return;
    if (idRef.current !== id) {
      registry.unregister(idRef.current);
      idRef.current = id;
    }
    registry.register(id, node, order);
  }, [registry, id, node, order]);

  useEffect(() => {
    if (!registry) return;
    return () => {
      registry.unregister(idRef.current);
    };
  }, [registry]);
}

/**
 * Internal hook used by DashLayout to render registered topbar-right items.
 */
export function useDashHeaderRightItems(): DashHeaderItem[] {
  const items = useContext(DashHeaderItemsContext);
  return useMemo(
    () => [...items].sort((a, b) => a.order - b.order),
    [items],
  );
}

export function DashHeaderRightSlot({ extra }: { extra?: ReactNode }) {
  const items = useDashHeaderRightItems();
  const hasExtra = extra !== null && extra !== undefined && extra !== false;
  if (items.length === 0 && !hasExtra) return null;

  return (
    <div className="adash-topbar-custom">
      {items.map((item) => (
        <Fragment key={item.id}>{item.node}</Fragment>
      ))}
      {hasExtra ? extra : null}
    </div>
  );
}
