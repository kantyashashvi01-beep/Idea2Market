"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api, getStoredUser } from "@/lib/api";
import {
  Compass,
  Video,
  MessageSquare,
  ShoppingBag,
  Layers,
  Cpu,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ArrowLeft,
  Send,
  Building2,
  Check,
  ExternalLink,
} from "lucide-react";

export default function ExplorerProductReviewPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.id as string;

  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "requirements" | "architecture" | "bom" | "roadmap" | "readiness">("overview");

  // Feedback State
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [newFeedback, setNewFeedback] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  // Bulk Order State
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderQty, setOrderQty] = useState<number>(20);
  const [targetPrice, setTargetPrice] = useState<string>("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | undefined>(undefined);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  const currentUser = getStoredUser();

  useEffect(() => {
    if (projectId) {
      loadData();
      const interval = setInterval(() => {
        loadData(false);
      }, 15000);
      return () => clearInterval(interval);
    }
  }, [projectId]);

  const loadData = async (showLoadingSpinner = true) => {
    try {
      if (showLoadingSpinner) setLoading(true);
      setError(null);
      const data = await api.getMarketplaceDetail(projectId);
      setDetail(data);

      try {
        const fbList = await api.getMarketplaceFeedbacks(projectId);
        setFeedbacks(fbList);
      } catch {
        // Fallback if public endpoint is quiet
      }
    } catch (err: any) {
      if (showLoadingSpinner) setError(err.message || "Failed to load project details.");
    } finally {
      if (showLoadingSpinner) setLoading(false);
    }
  };

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      router.push(`/login?redirect=/explore/${projectId}`);
      return;
    }
    if (!newFeedback.trim()) return;

    try {
      setSubmittingFeedback(true);
      setFeedbackSuccess(null);
      const fb = await api.submitFeedback(projectId, newFeedback.trim());
      setFeedbacks((prev) => [fb, ...prev]);
      setNewFeedback("");
      setFeedbackSuccess("Your modification request has been sent to the manufacturer!");
    } catch (err: any) {
      alert(err.message || "Failed to submit feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      router.push(`/login?redirect=/explore/${projectId}`);
      return;
    }
    if (!location || !phone || orderQty < 1) {
      alert("Please enter delivery location, phone number, and a valid quantity.");
      return;
    }

    try {
      setSubmittingOrder(true);
      await api.submitBulkOrder(projectId, {
        quantity: orderQty,
        target_unit_price_inr: targetPrice ? parseFloat(targetPrice) : undefined,
        delivery_location: location.trim(),
        contact_phone: phone.trim(),
        company_name: company.trim() || undefined,
        notes: notes.trim() || undefined,
        feedback_id: selectedFeedbackId,
      });

      setOrderSuccess(`Bulk order inquiry for ${orderQty} units placed successfully! The manufacturer will contact you.`);
      setShowOrderModal(false);
    } catch (err: any) {
      alert(err.message || "Failed to submit bulk order.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const renderVideoPlayer = (url: string) => {
    if (!url) return null;
    // Check YouTube
    const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (ytMatch) {
      return (
        <div className="aspect-video w-full rounded-xl overflow-hidden shadow-md bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${ytMatch[1]}`}
            title="Prototype Video Demo"
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    // Check Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return (
        <div className="aspect-video w-full rounded-xl overflow-hidden shadow-md bg-black">
          <iframe
            src={`https://player.vimeo.com/video/${vimeoMatch[1]}`}
            title="Prototype Video Demo"
            className="w-full h-full border-0"
            allowFullScreen
          />
        </div>
      );
    }

    // Direct MP4 or external web link
    return (
      <div className="p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Video className="w-8 h-8 text-emerald-400 shrink-0" />
          <div>
            <div className="text-xs font-semibold text-slate-200">Prototype Demo Video</div>
            <div className="text-[11px] text-slate-400 truncate max-w-md">{url}</div>
          </div>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <span>Watch Demo</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto" />
        <p className="text-xs text-slate-500">Loading product potentiality report...</p>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error || "Project could not be found."}
        </div>
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explore Showcase</span>
        </Link>
      </div>
    );
  }

  const { project, bom, requirements, subsystems, roadmap, rule_findings, safety_warning } = detail;
  const [lowInr, highInr] = bom?.grand_total_inr || [0, 0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Explore Showcase</span>
      </Link>

      {/* Product Hero & Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
              {project.domain.replace(/_/g, " ")}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              Verified Enlisted Product
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {project.title}
          </h1>

          <p className="text-sm text-slate-600 leading-relaxed">
            {detail.idea_text}
          </p>
        </div>

        {/* Action Callout */}
        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 shrink-0 lg:w-80">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Unit / Prototype Range</span>
            <div className="text-xl font-extrabold font-mono text-emerald-800">
              ₹{lowInr.toLocaleString()} - ₹{highInr.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-400">Deterministic INR cost estimate</span>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={() => setShowOrderModal(true)}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Place Bulk Order</span>
            </button>
            <a
              href="#modifications-section"
              className="w-full py-2 px-3 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs text-center transition-colors flex items-center justify-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
              <span>Request Custom Modifications</span>
            </a>
          </div>
        </div>
      </div>

      {orderSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{orderSuccess}</span>
        </div>
      )}

      {/* Prototype Video Section (if manufacturer uploaded) */}
      {project.video_url && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Video className="w-4 h-4 text-emerald-600" />
            <span>Prototype Demo & Physical Validation Video</span>
          </div>
          {renderVideoPlayer(project.video_url)}
          {project.video_description && (
            <p className="text-xs text-slate-600 italic">
              Manufacturer notes: {project.video_description}
            </p>
          )}
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-200 overflow-x-auto text-xs font-bold text-slate-600 bg-slate-50/50">
          {[
            { id: "overview", label: "Executive Summary" },
            { id: "requirements", label: `Requirements (${requirements.length})` },
            { id: "architecture", label: `Architecture (${subsystems.length})` },
            { id: "bom", label: `BOM (${bom.items?.length || 0})` },
            { id: "roadmap", label: `Roadmap (${roadmap.length})` },
            { id: "readiness", label: `DFM & Readiness (${rule_findings.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-3 border-b-2 whitespace-nowrap transition-all ${
                activeTab === t.id
                  ? "border-emerald-600 text-emerald-800 bg-white"
                  : "border-transparent hover:text-slate-900 hover:bg-slate-100/50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Overview */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">Product Potentiality Brief</h3>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                  {detail.idea_text}
                </p>
              </div>

              {safety_warning && (
                <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-950 text-xs flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Safety-Critical Advisory</span>
                    <span>{safety_warning}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Closed-World BOM</span>
                  <span className="text-lg font-bold text-slate-800">{bom.items?.length || 0} Components</span>
                  <span className="text-[10px] text-slate-500 block">100% sourced from verified catalogue</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Execution Stages</span>
                  <span className="text-lg font-bold text-slate-800">{roadmap.length} Roadmap Milestones</span>
                  <span className="text-[10px] text-slate-500 block">From bench prototype to pilot deployment</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">DFM Readiness</span>
                  <span className="text-lg font-bold text-slate-800">{rule_findings.length} Rule Checks</span>
                  <span className="text-[10px] text-slate-500 block">Thermal, ingress & manufacturing rules</span>
                </div>
              </div>
            </div>
          )}

          {/* Requirements */}
          {activeTab === "requirements" && (
            <div className="space-y-3">
              {requirements.map((r: any) => (
                <div key={r.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/30 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded ${
                        r.kind === "functional" ? "bg-emerald-100 text-emerald-800" : "bg-purple-100 text-purple-800"
                      }`}>
                        {r.kind}
                      </span>
                      <span className="text-[9px] uppercase font-semibold text-slate-400">Priority: {r.priority}</span>
                    </div>
                    <p className="text-xs text-slate-700">{r.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Architecture */}
          {activeTab === "architecture" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subsystems.map((s: any) => (
                <div key={s.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
                    <Cpu className="w-4 h-4 text-emerald-600" />
                    <span>{s.name}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{s.purpose}</p>
                </div>
              ))}
            </div>
          )}

          {/* BOM */}
          {activeTab === "bom" && (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                      <th className="py-2 px-3">Component</th>
                      <th className="py-2 px-3 text-center">Qty</th>
                      <th className="py-2 px-3">Unit Range (INR)</th>
                      <th className="py-2 px-3">Total Subtotal</th>
                      <th className="py-2 px-3">Role in Design</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bom.items?.map((item: any) => (
                      <tr key={item.component_id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{item.name}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-slate-700">{item.quantity}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">₹{item.unit_low_inr?.toLocaleString()} - ₹{item.unit_high_inr?.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">₹{item.total_low_inr?.toLocaleString()} - ₹{item.total_high_inr?.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-slate-500">{item.role_in_design}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Roadmap */}
          {activeTab === "roadmap" && (
            <div className="space-y-3">
              {roadmap.map((stage: any, idx: number) => (
                <div key={stage.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{stage.title}</span>
                      <span className="text-[10px] text-slate-500 font-medium">({stage.duration_note})</span>
                    </div>
                    <p className="text-xs text-slate-600">{stage.deliverable}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Readiness */}
          {activeTab === "readiness" && (
            <div className="space-y-3">
              {rule_findings.map((f: any) => (
                <div key={f.id} className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-start gap-3">
                  <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded shrink-0 mt-0.5 ${
                    f.status === "pass" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                  }`}>
                    {f.status}
                  </span>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 block">{f.rule_id}</span>
                    <p className="text-xs text-slate-700">{f.note}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modifications & Feedback Loop Section */}
      <div id="modifications-section" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider">
            <MessageSquare className="w-4 h-4" />
            <span>Interactive Client Modification Loop</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">Request Custom Modifications from Manufacturer</h2>
          <p className="text-xs text-slate-500">
            Need adjustments to battery capacity, tank size, dimensions, or sensors? Submit your requested changes. 
            The manufacturer will modify the product, film a prototype video demo, and notify you when marked done!
          </p>
        </div>

        {feedbackSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackSuccess}</span>
          </div>
        )}

        {/* Feedback form */}
        <form onSubmit={handleSendFeedback} className="space-y-3">
          <textarea
            rows={3}
            value={newFeedback}
            onChange={(e) => setNewFeedback(e.target.value)}
            placeholder="e.g. We require 6 hours battery runtime and deep mud treads for cotton fields in Gujarat. Please update the design."
            required
            className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
          <div className="flex justify-between items-center">
            <span className="text-[11px] text-slate-400">
              {currentUser ? `Submitting as ${currentUser.email}` : "You will be prompted to sign in to submit feedback"}
            </span>
            <button
              type="submit"
              disabled={submittingFeedback}
              className="py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submittingFeedback ? "Submitting..." : "Send Request to Manufacturer"}</span>
            </button>
          </div>
        </form>

        {/* Existing Feedbacks / Requests by this client */}
        {feedbacks.length > 0 && (
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Your Submitted Modification Requests ({feedbacks.length})
            </h4>

            <div className="space-y-3">
              {feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className={`p-4 rounded-xl border text-xs space-y-3 ${
                    fb.status === "done"
                      ? "bg-emerald-50/50 border-emerald-300"
                      : fb.status === "in_progress"
                      ? "bg-amber-50/50 border-amber-300"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">Your Request:</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        fb.status === "done"
                          ? "bg-emerald-600 text-white"
                          : fb.status === "in_progress"
                          ? "bg-amber-500 text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {fb.status}
                    </span>
                  </div>

                  <p className="text-slate-700">{fb.comment}</p>

                  {/* Manufacturer response & video when marked done */}
                  {fb.status === "done" && (
                    <div className="p-3.5 rounded-lg bg-white border border-emerald-200 space-y-2 mt-2">
                      <div className="flex items-center gap-1.5 font-bold text-emerald-800 text-[11px]">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Manufacturer Completed Changes & Verified with Video Demo</span>
                      </div>
                      {fb.manufacturer_response && (
                        <p className="text-slate-600">{fb.manufacturer_response}</p>
                      )}
                      {fb.video_url && (
                        <div className="pt-1">
                          <a
                            href={fb.video_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-600 text-white font-semibold text-[11px] hover:bg-emerald-500 transition-colors"
                          >
                            <Video className="w-3 h-3" />
                            <span>Watch Prototype Video of Completed Modifications</span>
                          </a>
                        </div>
                      )}
                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setSelectedFeedbackId(fb.id);
                            setShowOrderModal(true);
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-[11px] flex items-center gap-1.5 shadow-sm"
                        >
                          <ShoppingBag className="w-3 h-3 text-emerald-400" />
                          <span>Place Bulk Order for this Modified Variant</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bulk Order Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-base text-slate-900">Place Bulk Production Order</h3>
              </div>
              <button
                onClick={() => setShowOrderModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Product</label>
                <input
                  type="text"
                  disabled
                  value={project.title}
                  className="w-full p-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Quantity (Units) *</label>
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    required
                    value={orderQty}
                    onChange={(e) => setOrderQty(parseInt(e.target.value) || 1)}
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Unit Price (INR)</label>
                  <input
                    type="number"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    placeholder={`e.g. ${lowInr}`}
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Delivery APMC / Hub / Location *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Pune Agricultural Logistics Park, Maharashtra"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Phone *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91-9876543210"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Buyer / Company Name</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Kisan FPO Union"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes / Delivery Constraints</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Delivery required before monsoon season; need test certificate"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowOrderModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{submittingOrder ? "Submitting Order..." : "Confirm & Send Bulk Order"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
