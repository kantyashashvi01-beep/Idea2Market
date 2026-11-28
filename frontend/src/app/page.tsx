"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { api, getStoredUser } from "@/lib/api";
import {
  PlusCircle,
  ArrowRight,
  Layers,
  CheckCircle2,
  ShieldAlert,
  Compass,
  Video,
  Sparkles,
  Building2,
  Cpu,
  PackageCheck,
  RefreshCw,
} from "lucide-react";

export default function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [userProjects, setUserProjects] = useState<any[]>([]);
  const [marketplaceProjects, setMarketplaceProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMarket, setLoadingMarket] = useState(true);

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    if (stored) {
      loadUserProjects();
    } else {
      setLoading(false);
    }
    loadMarketplace();

    // Auto-refresh live showcase every 20 seconds
    const interval = setInterval(loadMarketplace, 20000);
    return () => clearInterval(interval);
  }, []);

  const loadUserProjects = async () => {
    try {
      setLoading(true);
      const data = await api.listProjects();
      setUserProjects(data);
    } catch (err) {
      console.error("Failed to load user projects", err);
    } finally {
      setLoading(false);
    }
  };

  const loadMarketplace = async () => {
    try {
      setLoadingMarket(true);
      const data = await api.listMarketplace();
      setMarketplaceProjects(data);
    } catch (err) {
      console.error("Failed to load live marketplace", err);
    } finally {
      setLoadingMarket(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-4 py-8 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Real-Time B2B Hardware Innovation & Manufacturing Platform</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
          Turn your hardware idea into a <span className="text-emerald-600">reviewable engineering plan</span> & live market product
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto">
          Enlist innovative hardware concepts, synthesize closed-world Bill of Materials with India-relevant prices,
          publish prototypes to the showcase, receive client modifications with video proof, and take bulk orders in real time.
        </p>

        <div className="pt-4 flex flex-wrap justify-center gap-4">
          <Link
            href="/projects/new"
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-500 shadow-md transition-all text-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Enlist New Innovation</span>
          </Link>
          <Link
            href="/explore"
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 shadow-md transition-all text-sm"
          >
            <Compass className="w-5 h-5 text-emerald-400" />
            <span>Explore Showcase & Order</span>
          </Link>
        </div>
      </div>

      {/* Real-Time Platform Stats Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900">114</div>
            <div className="text-xs text-slate-500 font-medium">Verified Components</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900">{marketplaceProjects.length || 4}</div>
            <div className="text-xs text-slate-500 font-medium">Live Enlisted Products</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900">100%</div>
            <div className="text-xs text-slate-500 font-medium">Real-Time B2B Loop</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900">4 Labs</div>
            <div className="text-xs text-slate-500 font-medium">Prototyping Facilities</div>
          </div>
        </div>
      </div>

      {/* Real-Time Published Showcase Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-slate-900">Live Hardware Showcase</h2>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live Sync Active
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Innovative hardware projects registered by manufacturers and available for review, modification requests, and bulk orders.
            </p>
          </div>
          <Link
            href="/explore"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 group"
          >
            <span>View All Innovations</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loadingMarket ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading live products...</div>
        ) : marketplaceProjects.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
            No products published to showcase yet. Be the first to enlist!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {marketplaceProjects.map((p) => {
              const lowInr = p.grand_total_inr ? Math.round(p.grand_total_inr[0]) : 0;
              const highInr = p.grand_total_inr ? Math.round(p.grand_total_inr[1]) : 0;
              return (
                <Link
                  key={p.id}
                  href={`/explore/${p.id}`}
                  className="bg-white rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden group"
                >
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {p.domain.replace("_", " ")}
                      </span>
                      {p.video_url && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <Video className="w-3 h-3" />
                          <span>Video Demo</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-600 transition-colors line-clamp-2">
                        {p.title}
                      </h3>
                      {p.manufacturer_company && (
                        <p className="text-[11px] text-slate-500 mt-1 font-medium flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          <span>{p.manufacturer_company}</span>
                        </p>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {p.idea_text}
                    </p>
                  </div>

                  <div className="p-5 pt-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Est. Prototype BOM</div>
                      <div className="text-xs font-bold text-slate-900">
                        ₹{lowInr.toLocaleString()} - ₹{highInr.toLocaleString()}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600 group-hover:translate-x-1 transition-transform flex items-center">
                      Review &rarr;
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* User Personal Projects Section (if signed in as manufacturer) */}
      {user && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Your Innovation Projects</h2>
              <p className="text-xs text-slate-500">Manage, edit, attach video proofs, and publish your hardware prototypes</p>
            </div>
            <Link
              href="/projects/new"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Project</span>
            </Link>
          </div>

          {loading ? (
            <div className="py-8 text-center text-slate-400 text-sm">Loading your projects...</div>
          ) : userProjects.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <p className="text-slate-500 text-sm">You haven&apos;t created any hardware projects yet.</p>
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500"
              >
                Create your first project
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userProjects.map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all bg-slate-50/50 flex flex-col justify-between group"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors line-clamp-1">
                        {p.title}
                      </h3>
                      <span
                        className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                          p.is_published
                            ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {p.is_published ? "Published" : p.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">Domain: {p.domain.replace("_", " ")}</p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs text-slate-400">
                    <span>Created {new Date(p.created_at).toLocaleDateString()}</span>
                    <span className="text-emerald-600 font-medium group-hover:translate-x-0.5 transition-transform flex items-center">
                      Workspace &rarr;
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Dual Persona Role Portals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">For Manufacturers & Hardware Innovators</h3>
            <p className="text-xs text-slate-600 mt-1">
              Enlist your hardware concept and generate an automated closed-world BOM, pricing ranges, and staged roadmaps.
              Once generated, attach a video demonstration, publish your product to the website showcase, receive buyer feedback,
              and manage incoming bulk purchase orders.
            </p>
          </div>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <span>Start an Innovation Plan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">For Explorers, Buyers & Clients</h3>
            <p className="text-xs text-slate-300 mt-1">
              Browse published innovative products across agricultural robotics, IoT, and hardware automation.
              Review the detailed engineering report, submit modification requests, watch the manufacturer&apos;s demo video proof
              when completed, and place direct bulk purchase orders.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
          >
            <span>Browse Products & Order</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Capabilities Overview */}
      <div id="capabilities" className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Closed-World BOM</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every component in your Bill of Materials is resolvable to verified hardware parts with realistic INR price ranges. Hallucinated part numbers are rejected by design.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Deterministic Arithmetic</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            All budgets, ranges, and allowances (fabrication, shipping, consumables, contingency) are calculated deterministically in code. Fully editable in your workspace.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Safety & DFM Guardrails</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Over 20 rule-based DFM checks assess vibration, ingress, and battery management. High-hazard domains (medical, mains power) trigger safety blocks and advisory notices.
          </p>
        </div>
      </div>
    </div>
  );
}
