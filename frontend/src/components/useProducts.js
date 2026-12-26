import { useEffect, useState } from "react";
import { api } from "../api";

export default function useProducts() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/products")
      .then(setItems)
      .catch(() => setError("Impossible de charger les produits. Actualisez la page."));
  }, []);
  return { items, error };
}
