"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  Compass,
  Video,
  MessageSquare,
  ArrowRight,
  ShieldAlert,
  SlidersHorizontal,
  Layers,
  Sparkles,
} from "lucide-react";

export default function ExploreShowcasePage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string>("all");

  const domains = [
    { id: "all", label: "All Innovations" },
    { id: "agricultural_robotics", label: "Agricultural Robotics" },
    { id: "iot_agritech", label: "IoT & Agritech" },
    { id: "general_hardware", label: "Industrial & Energy" },
  ];

  useEffect(() => {
    loadProjects();
    const interval = setInterval(() => {
      loadProjects(false);
    }, 15000);
    return () => clearInterval(interval);
  }, [selectedDomain]);

  const loadProjects = async (showLoadingSpinner = true) => {
    try {
      if (showLoadingSpinner) setLoading(true);
      setError(null);
      const domainParam = selectedDomain === "all" ? undefined : selectedDomain;
      const data = await api.listMarketplace(domainParam);
      setProjects(data);
    } catch (err: any) {
      if (showLoadingSpinner) setError(err.message || "Failed to load showcase projects.");
    } finally {
      if (showLoadingSpinner) setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Compass className="w-3.5 h-3.5" />
            <span>Hardware Innovation Showcase</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Discover Pre-Engineered Hardware Products
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            Review innovative products enlisted by verified manufacturers. Inspect their engineering potentiality, 
            request custom modifications, watch prototype video demos, and place bulk production orders directly.
          </p>
        </div>
      </div>

      {/* Domain Filter Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {domains.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDomain(d.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedDomain === d.id
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Showing <span className="font-bold text-slate-800">{projects.length}</span> published products
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto" />
          <p className="text-xs text-slate-500">Loading showcase innovations...</p>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center">
          {error}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Published Products in this Category</h3>
          <p className="text-xs text-slate-500">
            Manufacturers have not yet published projects under this domain. Are you a manufacturer? Enlist your project and publish it to the showcase!
          </p>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Enlist New Hardware Project</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => {
            const hasVideo = !!p.video_url;
            const [lowInr, highInr] = p.grand_total_inr || [0, 0];

            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {p.domain.replace(/_/g, " ")}
                    </span>
                    {hasVideo && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                        <Video className="w-3 h-3 text-purple-600" />
                        <span>Demo Video</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1">
                    {p.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {p.idea_text}
                  </p>

                  {p.safety_flag && (
                    <div className="p-2 rounded-lg bg-orange-50 border border-orange-200 text-orange-800 text-[11px] flex items-center gap-1.5 font-medium">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-orange-600" />
                      <span>Safety-Critical: Engineer review required</span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Est. Budget Range</span>
                      <span className="font-mono font-bold text-slate-800">
                        {lowInr > 0 ? `₹${lowInr.toLocaleString()} - ₹${highInr.toLocaleString()}` : "Pending Estimate"}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Modifications</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        <MessageSquare className="w-3 h-3 text-slate-400" />
                        <span>{p.feedback_count} feedback</span>
                      </span>
                    </div>
                  </div>

                  {p.manufacturer_company && (
                    <div className="text-[11px] text-slate-500">
                      Manufacturer: <span className="font-semibold text-slate-700">{p.manufacturer_company}</span>
                    </div>
                  )}

                  <Link
                    href={`/explore/${p.id}`}
                    className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <span>Review Potentiality & Order</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
