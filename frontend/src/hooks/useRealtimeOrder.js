import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export function useRealtimeOrder(orderId) {
  const [order, setOrder] = useState(null);
  const [statusHistory, setStatusHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;

    let cancelled = false;

    // Create the channel synchronously so cleanup always removes it. It used to
    // be created after the async fetch, so cleanup could run before it existed:
    // the channel leaked, and React StrictMode's second mount got the same
    // still-joining channel back, which throws "cannot add postgres_changes
    // callbacks ... after subscribe()".
    const channel = supabase
      .channel("order-" + orderId)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `id=eq.${orderId}`,
        },
        (payload) => setOrder(payload.new)
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "order_status_history",
          filter: `order_id=eq.${orderId}`,
        },
        (payload) => setStatusHistory((prev) => [...prev, payload.new])
      )
      .subscribe();

    async function fetchInitial() {
      const [{ data: orderData }, { data: historyData }] = await Promise.all([
        supabase.from("orders").select("*").eq("id", orderId).single(),
        supabase
          .from("order_status_history")
          .select("*")
          .eq("order_id", orderId)
          .order("created_at", { ascending: true }),
      ]);
      if (cancelled) return;

      setOrder(orderData ?? null);
      setStatusHistory(historyData ?? []);
      setLoading(false);
    }

    fetchInitial();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [orderId]);

  return { order, statusHistory, loading };
}
