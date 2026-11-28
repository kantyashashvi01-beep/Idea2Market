"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { api, getStoredUser } from "@/lib/api";
import {
  Compass,
  MessageSquare,
  ShoppingBag,
  Video,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  MapPin,
  Building2,
} from "lucide-react";

export default function ClientDashboardPage() {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"feedbacks" | "orders">("feedbacks");

  const currentUser = getStoredUser();

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      loadData(false);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async (showLoadingSpinner = true) => {
    try {
      if (showLoadingSpinner) setLoading(true);
      setError(null);
      const [fbList, orderList] = await Promise.all([
        api.getClientFeedbacks(),
        api.getClientOrders(),
      ]);
      setFeedbacks(fbList);
      setOrders(orderList);
    } catch (err: any) {
      if (showLoadingSpinner) setError(err.message || "Failed to load dashboard data.");
    } finally {
      if (showLoadingSpinner) setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">
            <Compass className="w-4 h-4" />
            <span>Explorer / Client Portal</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Requests &amp; Bulk Orders</h1>
          <p className="text-xs text-slate-500">
            Track requested hardware modifications, watch manufacturer prototype demo videos, and check bulk order progress.
          </p>
        </div>

        <Link
          href="/explore"
          className="self-start sm:self-center px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5"
        >
          <Compass className="w-4 h-4" />
          <span>Explore More Products</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab("feedbacks")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-all ${
            activeTab === "feedbacks"
              ? "border-blue-600 text-blue-800 bg-white"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>My Requested Modifications ({feedbacks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-all ${
            activeTab === "orders"
              ? "border-blue-600 text-blue-800 bg-white"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>My Bulk Orders ({orders.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto" />
          <p className="text-xs text-slate-500">Loading your requests...</p>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      ) : activeTab === "feedbacks" ? (
        // Feedback List
        feedbacks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Modification Requests Yet</h3>
            <p className="text-xs text-slate-500">
              Browse products in the Explore Showcase and request custom engineering modifications from manufacturers.
            </p>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {feedbacks.map((fb) => (
              <div
                key={fb.id}
                className={`bg-white rounded-2xl border p-6 shadow-sm hover:shadow-md transition-all space-y-3 ${
                  fb.status === "done" ? "border-emerald-300 ring-1 ring-emerald-500/20" : "border-slate-200"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="space-y-0.5">
                    <Link
                      href={`/explore/${fb.project_id}`}
                      className="font-bold text-base text-slate-900 hover:text-blue-600 flex items-center gap-1.5"
                    >
                      <span>{fb.project_title || "Hardware Project"}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                    <span className="text-xs text-slate-400">
                      Requested on {new Date(fb.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider self-start sm:self-center ${
                      fb.status === "done"
                        ? "bg-emerald-600 text-white"
                        : fb.status === "in_progress"
                        ? "bg-amber-500 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {fb.status === "done" ? "Modifications Completed" : fb.status}
                  </span>
                </div>

                <div className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-900 block mb-1">Your Requested Changes:</span>
                  <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-800">
                    {fb.comment}
                  </p>
                </div>

                {/* When manufacturer completed and uploaded video */}
                {fb.status === "done" && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3 mt-3">
                    <div className="flex items-center gap-2 font-bold text-emerald-900 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Manufacturer Completed Modifications &amp; Verified with Prototype Video!</span>
                    </div>

                    {fb.manufacturer_response && (
                      <p className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-emerald-200">
                        <span className="font-semibold text-emerald-800 block mb-0.5">Manufacturer Note:</span>
                        {fb.manufacturer_response}
                      </p>
                    )}

                    <div className="flex items-center flex-wrap gap-3 pt-1">
                      {fb.video_url && (
                        <a
                          href={fb.video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors shadow-sm"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Watch Prototype Modification Video</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}

                      <Link
                        href={`/explore/${fb.project_id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors shadow-sm"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Place Bulk Order for this Variant</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : (
        // Orders List
        orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Bulk Orders Placed Yet</h3>
            <p className="text-xs text-slate-500">
              When you find a hardware innovation that fits your requirements, you can place a bulk order inquiry directly.
            </p>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <div
                key={o.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-base text-slate-900">{o.project_title}</h3>
                    <div className="text-xs text-slate-400">
                      Order ID: <span className="font-mono">{o.id.slice(0, 8)}</span> &bull; Placed {new Date(o.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider self-start sm:self-center bg-blue-100 text-blue-800">
                    Status: {o.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Quantity</span>
                    <span className="text-base font-bold text-slate-900">{o.quantity} Units</span>
                    {o.total_estimated_inr && (
                      <span className="text-xs font-mono font-bold text-emerald-800 block">
                        Est: ₹{o.total_estimated_inr.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Delivery Location</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{o.delivery_location}</span>
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Manufacturer</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>{o.manufacturer_company || "Verified Manufacturer"}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
