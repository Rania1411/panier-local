import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useStore = create(
  persist(
    (set) => ({
      user: null,
      cart: {},
      slow: false,
      expired: false,
      login: (user) => set({ user, cart: {}, expired: false }),
      logout: (expired = false) => set({ user: null, cart: {}, expired }),
      setSlow: (slow) => set({ slow }),
      setItem: (product, quantity) =>
        set((s) => {
          // Units are whole numbers, weights keep up to 3 decimals
          let value = Number(quantity);
          value =
            product.unit === "UNITE"
              ? Math.floor(value)
              : Math.round(value * 1000) / 1000;
          if (product.stock != null) value = Math.min(value, Number(product.stock));
          const cart = { ...s.cart, [product.id]: { product, quantity: value } };
          if (!(value > 0)) delete cart[product.id];
          return { cart };
        }),
      clear: () => set({ cart: {} }),
    }),
    { name: "panierlocal", partialize: ({ user, cart }) => ({ user, cart }) },
  ),
);
