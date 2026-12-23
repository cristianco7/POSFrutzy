import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from "react";

import type { CartItem, Order, OrderStatus, Product, Category, Flavor, Extra, CatalogRow } from "@/types/pos";
import { CATEGORIES, PRODUCTS, FLAVORS, EXTRAS } from "@/data/products";
import { adminClient, supabase } from "@/lib/supabase";
import { applyCatalog } from "@/lib/catalog";

interface POSContextType {
  // Catalog (editable in admin)
  categories: Category[];
  products: Product[];
  flavors: Flavor[];
  extras: Extra[];
  setCategories: (c: Category[]) => void;
  /** Saves a product or extra for every device. Resolves to false if it was not saved. */
  saveCatalogItem: (kind: CatalogRow["kind"], item: Product | Extra, deleted?: boolean) => Promise<boolean>;
  setFlavors: (f: Flavor[]) => void;

  // Cart
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartItemQuantity: (cartItemId: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;

  // Orders
  orders: Order[];
  placeOrder: (location: string, note?: string) => Promise<Order | null>;
  toggleFlavorAvailability: (id: string, available: boolean) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<boolean>;
  closeRegister: () => Promise<void>;
  orderCounter: number;

  loading: boolean;
}



const POSContext = createContext<POSContextType | undefined>(undefined);

export function POSProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [catalogRows, setCatalogRows] = useState<CatalogRow[]>([]);
  const products = useMemo(() => applyCatalog(PRODUCTS, catalogRows, "product"), [catalogRows]);
  const extras = useMemo(() => applyCatalog(EXTRAS, catalogRows, "extra"), [catalogRows]);
  const [flavors, setFlavors] = useState<Flavor[]>(FLAVORS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderCounter, setOrderCounter] = useState<number>(1);
  const [loading, setLoading] = useState(true);

  const fetchCatalog = useCallback(async () => {
    const { data, error } = await supabase.from('catalog').select('*').order('id');
    if (error || !data) {
      console.error("Error fetching catalog:", error);
      return;
    }
    setCatalogRows(data as CatalogRow[]);
  }, []);

  const fetchOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) {
      console.error("Error fetching orders:", error);
      return;
    }

    setOrders(data.map(o => ({
      ...o,
      orderNumber: o.order_number,
      customerNote: o.customer_note,
      location: o.location || "Para llevar",
      createdAt: new Date(o.created_at),
      updatedAt: new Date(o.updated_at),
      items: typeof o.items === 'string' ? JSON.parse(o.items) : o.items
    })));

    const maxCounter = Math.max(0, ...data.map(o => o.order_number || 0));
    setOrderCounter(c => Math.max(c, maxCounter + 1));
  }, []);

  // Real-time events are lost while a tablet sleeps or is offline, so reload on return
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") {
        void fetchOrders();
        void fetchCatalog();
      }
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [fetchOrders, fetchCatalog]);

  // Initial Fetch and Real-time Subscription
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);

      // Fetch Flavors
      const { data: flavorsData, error: flavorsError } = await supabase
        .from('flavors')
        .select('*')
        .order('name');
      
      if (!flavorsError && flavorsData && flavorsData.length > 0) {
        setFlavors(flavorsData);
      } else if (flavorsError && (flavorsError as any).code !== 'PGRST116') {
        console.error("Error fetching flavors:", flavorsError);
      }

      await Promise.all([fetchOrders(), fetchCatalog()]);
      setLoading(false);
    };

    fetchInitialData();

    // Subscribe to real-time changes
    const ordersSubscription = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newOrder = payload.new as Order;
            setOrders((prev) => {
              // Check if order already exists (from optimistic update)
              if (prev.find(o => o.id === newOrder.id)) return prev;

              return [{
                ...newOrder,
                orderNumber: (newOrder as any).order_number,
                customerNote: (newOrder as any).customer_note,
                location: (newOrder as any).location || "Para llevar",
                createdAt: new Date((newOrder as any).created_at),
                updatedAt: new Date((newOrder as any).updated_at),
                items: typeof newOrder.items === 'string' ? JSON.parse(newOrder.items as any) : newOrder.items
              }, ...prev];

            });
            setOrderCounter(c => Math.max(c, ((newOrder as any).order_number || 0) + 1));
          } else if (payload.eventType === 'UPDATE') {

            const updatedOrder = payload.new as Order;
            setOrders((prev) =>
              prev.map((o) => (o.id === updatedOrder.id ? {
                ...updatedOrder,
                orderNumber: (updatedOrder as any).order_number,
                customerNote: (updatedOrder as any).customer_note,
                location: (updatedOrder as any).location || "Para llevar",
                createdAt: new Date((updatedOrder as any).created_at),
                updatedAt: new Date((updatedOrder as any).updated_at),
                items: typeof updatedOrder.items === 'string' ? JSON.parse(updatedOrder.items as any) : updatedOrder.items

              } : o))
            );

          } else if (payload.eventType === 'DELETE') {
            setOrders((prev) => prev.filter((o) => o.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    // Real-time flavors
    const flavorsSubscription = supabase
      .channel('flavors_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'flavors' }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          const updatedFlavor = payload.new as Flavor;
          setFlavors((prev) => prev.map(f => f.id === updatedFlavor.id ? updatedFlavor : f));
        } else if (payload.eventType === 'INSERT') {
          setFlavors((prev) => [...prev, payload.new as Flavor].sort((a, b) => a.name.localeCompare(b.name)));
        } else if (payload.eventType === 'DELETE') {
          setFlavors((prev) => prev.filter(f => f.id !== payload.old.id));
        }
      })
      .subscribe();

    // Real-time menu changes made in Admin
    const catalogSubscription = supabase
      .channel('catalog_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'catalog' }, () => void fetchCatalog())
      .subscribe();

    return () => {
      supabase.removeChannel(catalogSubscription);
      supabase.removeChannel(ordersSubscription);
      supabase.removeChannel(flavorsSubscription);
    };

  }, [fetchOrders, fetchCatalog]);

  // No longer using localStorage for persistence


  const addToCart = useCallback((item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.id === item.id
            ? { ...c, quantity: c.quantity + item.quantity, totalPrice: c.unitPrice * (c.quantity + item.quantity) }
            : c
        );
      }
      return [...prev, item];
    });
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((c) => c.id !== cartItemId));
  }, []);

  const updateCartItemQuantity = useCallback((cartItemId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.id !== cartItemId));
    } else {
      setCart((prev) =>
        prev.map((c) =>
          c.id === cartItemId ? { ...c, quantity: qty, totalPrice: c.unitPrice * qty } : c
        )
      );
    }
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartTotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const placeOrder = useCallback(
    async (location: string, note?: string): Promise<Order | null> => {
      const orderId = crypto.randomUUID();
      const orderData = {
        id: orderId,
        orderNumber: orderCounter,
        items: [...cart],
        status: "pending" as OrderStatus,
        total: cartTotal,
        location,
        customerNote: note,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Optimistic Update
      setOrders(prev => [orderData, ...prev]);
      setOrderCounter(n => n + 1);
      setCart([]);

      const dbOrder = {
        id: orderId,
        order_number: orderCounter,
        items: JSON.stringify(cart),
        status: "pending",
        total: cartTotal,
        location: location,
        customer_note: note,
        created_at: orderData.createdAt.toISOString(),
        updated_at: orderData.updatedAt.toISOString(),
      };

      const { data, error } = await supabase
        .from('orders')
        .insert([dbOrder])
        .select()
        .single();

      if (error) {
        console.error("Error placing order:", error);
        // Rollback on error, giving the products back so nothing has to be retyped
        setOrders(prev => prev.filter(o => o.id !== orderId));
        setCart(prev => [...cart, ...prev]);
        return null;
      }

      return orderData;
    },
    [cart, cartTotal, orderCounter]
  );

  const saveCatalogItem = useCallback(
    async (kind: CatalogRow["kind"], item: Product | Extra, deleted = false) => {
      const row: CatalogRow = { kind, id: item.id, data: item, deleted };
      const isSame = (r: CatalogRow) => r.kind === kind && r.id === item.id;
      const previous = catalogRows.find(isSame);
      const replaceWith = (next?: CatalogRow) =>
        setCatalogRows((prev) => [...prev.filter((r) => !isSame(r)), ...(next ? [next] : [])]);

      replaceWith(row);
      const { error } = await adminClient.from('catalog').upsert(row);
      if (error) {
        console.error("Error saving catalog item:", error);
        replaceWith(previous);
        return false;
      }
      return true;
    },
    [catalogRows]
  );

  const toggleFlavorAvailability = useCallback(async (id: string, available: boolean) => {
    // Optimistic Update
    setFlavors(prev => prev.map(f => f.id === id ? { ...f, available } : f));

    const { error } = await supabase
      .from('flavors')
      .update({ available })
      .eq('id', id);

    if (error) {
      console.error("Error updating flavor availability:", error);
      // Revert on error
      const { data } = await supabase.from('flavors').select('*').eq('id', id).single();
      if (data) {
        setFlavors(prev => prev.map(f => f.id === id ? data : f));
      }
    }
  }, []);


  const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus) => {
    const previous = orders.find(o => o.id === orderId);

    // Optimistic Update
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status, updatedAt: new Date() } : o));

    const { error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId);

    if (error) {
      console.error("Error updating order status:", error);
      if (previous) {
        setOrders(prev => prev.map(o => o.id === orderId ? previous : o));
      }
      return false;
    }
    return true;
  }, [orders]);

  const closeRegister = useCallback(async () => {
    // Get all completed orders that are not archived
    const completedOrders = orders.filter(o => o.status === 'completed' && !o.archived_date);
    if (completedOrders.length === 0) return;

    const archiveDate = new Date().toISOString();
    
    // Optimistic Update
    setOrders(prev => prev.map(o => 
      (o.status === 'completed' && !o.archived_date) ? { ...o, archived_date: new Date(archiveDate) } : o
    ));

    const promises = completedOrders.map(o => 
      supabase.from('orders').update({ archived_date: archiveDate }).eq('id', o.id)
    );

    await Promise.all(promises);
  }, [orders]);

  const value = useMemo(
    () => ({

        categories,
        products,
        flavors,
        extras,
        setCategories,
        saveCatalogItem,
        setFlavors,
        cart,
        addToCart,
        removeFromCart,
        updateCartItemQuantity,
        clearCart,
        cartTotal,
        cartCount,
        orders,
        placeOrder,
        toggleFlavorAvailability,
        updateOrderStatus,
        closeRegister,
        orderCounter,

        loading,
    }),
    [
      categories, products, flavors, extras, cart, cartCount, cartTotal, orders, orderCounter, loading,
      addToCart, removeFromCart, updateCartItemQuantity, clearCart, placeOrder, saveCatalogItem, toggleFlavorAvailability, updateOrderStatus, closeRegister
    ]
  );

  return (
    <POSContext.Provider value={value}>
      {children}
    </POSContext.Provider>
  );
}

export function usePOS() {
  const ctx = useContext(POSContext);
  if (!ctx) throw new Error("usePOS must be used within POSProvider");
  return ctx;
}
