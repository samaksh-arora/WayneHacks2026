/**
 * @fileoverview Hook for fetching, subscribing to, and mutating orders.
 *
 * Scopes queries by role:
 *   - customer: sees only their own orders
 *   - driver:   sees orders assigned to them + all 'scheduled' (unassigned) orders
 *   - admin:    sees all orders (RLS allows unrestricted read)
 *
 * Maintains a live Supabase realtime subscription so the orders list updates
 * automatically when a driver or admin changes an order's status.
 *
 * Note: updateOrderStatus is intended for driver/admin use. Customers have no
 * INSERT policy on order_status_history, so the history write will silently
 * fail if called by a customer — the order status update itself will succeed.
 *
 * @module hooks/useOrders
 */
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./useAuth";

/**
 * @returns {{ orders: object[], loading: boolean, createOrder: Function, updateOrderStatus: Function }}
 */
export function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, role } = useAuth();

  useEffect(() => {
    if (!user || !role) {
      setOrders([]);
      setLoading(false);
      return;
    }

    fetchOrders();

    // Include user.id in channel name — prevents duplicate-channel issues if
    // the hook is mounted more than once simultaneously.
    const channel = supabase
      .channel(`orders-changes-${user.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          // Prepend new order so the list stays newest-first
          setOrders((prev) => [payload.new, ...prev]);
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        (payload) => {
          // Replace the changed order in place — updater form avoids stale closure
          setOrders((prev) =>
            prev.map((o) => (o.id === payload.new.id ? payload.new : o)),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, role]); // user?.id — the user object ref changes every render even when ID hasn't

  async function fetchOrders() {
    setLoading(true);
    try {
      let query = supabase.from("orders").select("*");

      if (role === "customer") {
        query = query.eq("customer_id", user.id);
      } else if (role === "driver") {
        // Drivers see orders assigned to them and all unassigned scheduled orders
        query = query.or(`driver_id.eq.${user.id},status.eq.scheduled`);
      }
      // admin: no additional filter — RLS returns all rows

      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      setOrders(data ?? []);
    } catch (err) {
      console.error("[useOrders] fetchOrders failed:", err.message);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  /**
   * Create a new order. Sets customer_id and initial status automatically.
   * The realtime INSERT event will update local state; the returned order data
   * lets the caller navigate to the new order immediately.
   *
   * @param {object} orderData - Order fields (pickup_address, delivery_address, pickup_time, etc.)
   * @returns {Promise<object>} The created order row.
   * @throws {Error} On auth failure or Supabase error.
   */
  async function createOrder(orderData) {
    if (!user) throw new Error("Must be authenticated to create an order");

    const { data, error } = await supabase
      .from("orders")
      .insert({
        ...orderData,
        customer_id: user.id,
        status: "scheduled", // always set by hook, never by caller
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Advance an order to a new status. Also writes a history row for the audit trail.
   * The history write is best-effort — if it fails the order update is NOT rolled back,
   * since losing a history record is less harmful than reverting a real status change.
   *
   * @param {string} orderId - UUID of the order to update.
   * @param {string} status - New status value (must be a valid order_status enum value).
   * @returns {Promise<void>}
   * @throws {Error} On auth failure or if the order update itself fails.
   */
  async function updateOrderStatus(orderId, status) {
    if (!user) throw new Error("Must be authenticated to update order status");

    const { error: updateError } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId);

    if (updateError) throw updateError;

    // History insert is best-effort
    const { error: historyError } = await supabase
      .from("order_status_history")
      .insert({ order_id: orderId, status, changed_by: user.id });

    if (historyError) {
      console.error("[useOrders] Status history write failed:", historyError.message);
    }
  }

  /**
   * Claim an unassigned order. Sets driver_id to the current user and records
   * the calculated price. The order status stays "scheduled" until the driver
   * physically confirms the pickup via StatusUpdater.
   *
   * @param {string} orderId - UUID of the order to claim.
   * @param {number} totalCents - Calculated price in cents.
   * @returns {Promise<void>}
   */
  async function acceptOrder(orderId, totalCents) {
    if (!user) throw new Error("Must be authenticated to accept an order");

    const { error } = await supabase
      .from("orders")
      .update({ driver_id: user.id, total_cents: totalCents })
      .eq("id", orderId);

    if (error) throw error;
  }

  return { orders, loading, createOrder, updateOrderStatus, acceptOrder };
}
