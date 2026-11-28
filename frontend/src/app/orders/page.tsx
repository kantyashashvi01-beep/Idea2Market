"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { api, getStoredUser } from "@/lib/api";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Phone,
  MapPin,
  Building2,
  ArrowRight,
  Truck,
  Package,
} from "lucide-react";

export default function ManufacturerOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const currentUser = getStoredUser();

  useEffect(() => {
    loadOrders();
    const interval = setInterval(() => {
      loadOrders(false);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = async (showLoadingSpinner = true) => {
    try {
      if (showLoadingSpinner) setLoading(true);
      setError(null);
      const data = await api.getManufacturerOrders();
      setOrders(data);
    } catch (err: any) {
      if (showLoadingSpinner) setError(err.message || "Failed to load received orders.");
    } finally {
      if (showLoadingSpinner) setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      setUpdatingId(orderId);
      const updated = await api.updateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err: any) {
      alert("Failed to update status: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-100 text-blue-800">Confirmed</span>;
      case "in_production":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-100 text-purple-800">In Production</span>;
      case "delivered":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">Delivered</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800">Inquiry Received</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
            <ShoppingBag className="w-4 h-4" />
            <span>Manufacturer Production Queue</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Received Client Bulk Orders</h1>
          <p className="text-xs text-slate-500">
            Orders placed by clients and explorers for your enlisted hardware innovations.
          </p>
        </div>

        <Link
          href="/"
          className="self-start sm:self-center px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-colors"
        >
          Back to Projects Dashboard
        </Link>
      </div>

      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto" />
          <p className="text-xs text-slate-500">Loading received orders...</p>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Orders Received Yet</h3>
          <p className="text-xs text-slate-500">
            Publish your innovative hardware projects on the Explore Showcase so clients can review and place bulk orders!
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
          >
            <span>View My Projects</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div
              key={o.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base text-slate-900">{o.project_title}</h3>
                    {getStatusBadge(o.status)}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>Order ID: <span className="font-mono">{o.id.slice(0, 8)}</span></span>
                    <span>&bull;</span>
                    <span>Received {new Date(o.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold">Update Status:</span>
                  <select
                    disabled={updatingId === o.id}
                    value={o.status}
                    onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                    className="text-xs font-semibold border border-slate-300 rounded-lg p-1.5 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="inquiry">Inquiry</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="in_production">In Production</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-xl space-y-1 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Order Volume & Value</span>
                  <div className="text-sm font-bold text-slate-800">
                    {o.quantity} Units
                  </div>
                  {o.total_estimated_inr && (
                    <div className="text-xs font-mono font-bold text-emerald-800">
                      Total: ₹{o.total_estimated_inr.toLocaleString()}
                    </div>
                  )}
                  {o.target_unit_price_inr && (
                    <div className="text-[11px] text-slate-500">
                      Target Unit Price: ₹{o.target_unit_price_inr.toLocaleString()}
                    </div>
                  )}
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl space-y-1 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Client Contact Info</span>
                  <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>{o.company_name || "Direct Client"}</span>
                  </div>
                  <div className="text-slate-600 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>{o.contact_phone}</span>
                  </div>
                  <div className="text-slate-500 text-[11px] truncate">
                    {o.client_email}
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl space-y-1 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Delivery Destination</span>
                  <div className="text-slate-700 flex items-start gap-1.5 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{o.delivery_location}</span>
                  </div>
                  {o.notes && (
                    <div className="text-[11px] text-slate-500 italic pt-1">
                      Note: &ldquo;{o.notes}&rdquo;
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
