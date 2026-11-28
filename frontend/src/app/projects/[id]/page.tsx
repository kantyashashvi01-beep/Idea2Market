"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  FileText,
  Layers,
  ShoppingBag,
  MapPin,
  AlertTriangle,
  CheckCircle,
  CheckCircle2,
  Clock,
  Download,
  Building,
  Edit2,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  Compass,
  Video,
  MessageSquare,
  Check,
  Send,
} from "lucide-react";

export default function ProjectReportWorkspace() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [detail, setDetail] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<
    "requirements" | "architecture" | "bom" | "roadmap" | "risks" | "readiness" | "facilities" | "feedback"
  >("requirements");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Marketplace & Video State
  const [publishing, setPublishing] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDesc, setVideoDesc] = useState("");
  const [savingVideo, setSavingVideo] = useState(false);

  // Feedbacks State
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState("");
  const [responseVideo, setResponseVideo] = useState("");
  const [savingResponse, setSavingResponse] = useState(false);

  useEffect(() => {
    loadProject();
    const interval = setInterval(() => {
      loadProject(false);
    }, 15000);
    return () => clearInterval(interval);
  }, [projectId]);

  const loadProject = async (showLoadingSpinner = true) => {
    try {
      if (showLoadingSpinner) setLoading(true);
      setError(null);
      const data = await api.getProjectDetail(projectId);
      setDetail(data);
      if (data.project?.video_url) {
        setVideoUrl(data.project.video_url);
        setVideoTitle(data.project.video_title || "");
        setVideoDesc(data.project.video_description || "");
      }

      // Fetch feedbacks
      try {
        const fbList = await api.getProjectFeedbacks(projectId);
        setFeedbacks(fbList);
      } catch {
        // Feedback fetch optional
      }
    } catch (err: any) {
      if (showLoadingSpinner) setError(err.message || "Failed to load project details.");
    } finally {
      if (showLoadingSpinner) setLoading(false);
    }
  };

  const handleTogglePublish = async () => {
    try {
      setPublishing(true);
      let updated;
      if (detail.project.is_published) {
        updated = await api.unpublishProject(projectId);
      } else {
        updated = await api.publishProject(projectId);
      }
      setDetail((prev: any) => ({ ...prev, project: updated }));
    } catch (err: any) {
      alert("Failed to update marketplace status: " + err.message);
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrl.trim()) return;

    try {
      setSavingVideo(true);
      const updated = await api.updateProjectVideo(projectId, {
        video_url: videoUrl.trim(),
        video_title: videoTitle.trim() || undefined,
        video_description: videoDesc.trim() || undefined,
      });
      setDetail((prev: any) => ({ ...prev, project: updated }));
      setShowVideoModal(false);
    } catch (err: any) {
      alert("Failed to save prototype video: " + err.message);
    } finally {
      setSavingVideo(false);
    }
  };

  const handleResolveFeedback = async (feedbackId: string, status: "in_progress" | "done") => {
    try {
      setSavingResponse(true);
      const updatedFb = await api.updateFeedbackResponse(projectId, feedbackId, {
        status,
        manufacturer_response: responseText.trim() || undefined,
        video_url: responseVideo.trim() || undefined,
      });

      setFeedbacks((prev) =>
        prev.map((f) => (f.id === feedbackId ? updatedFb : f))
      );
      setRespondingId(null);
      setResponseText("");
      setResponseVideo("");
    } catch (err: any) {
      alert("Failed to update feedback: " + err.message);
    } finally {
      setSavingResponse(false);
    }
  };

  const handleUpdateBOMQty = async (itemId: string, newQty: number) => {
    if (newQty < 1 || newQty > 100) return;
    try {
      setSaving(true);
      const updatedBom = await api.updateBOMItem(projectId, itemId, { quantity: newQty });
      setDetail((prev: any) => ({ ...prev, bom: updatedBom }));
    } catch (err: any) {
      alert("Failed to update quantity: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateAllowance = async (index: number, newPercent: number) => {
    if (newPercent < 0 || newPercent > 100) return;
    try {
      setSaving(true);
      const currentAllowances = [...detail.bom.allowances];
      currentAllowances[index].percent = newPercent;
      const updatedBom = await api.updateAllowances(projectId, currentAllowances);
      setDetail((prev: any) => ({ ...prev, bom: updatedBom }));
    } catch (err: any) {
      alert("Failed to update allowance: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadReport = async () => {
    try {
      const report = await api.downloadReport(projectId);
      const url = URL.createObjectURL(report);
      const link = document.createElement("a");
      link.href = url;
      link.download = "idea2market-report.pdf";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to download report.");
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto" />
        <p className="text-xs text-slate-500">Loading project engineering report...</p>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error || "Project could not be found."}
        </div>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const { project, requirements, subsystems, interfaces, bom, risks, roadmap, rule_findings, safety_warning } = detail;

  return (
    <div className="space-y-6">
      {/* Safety Alert if safety flag */}
      {project.safety_flag && (
        <div className="p-4 rounded-xl bg-orange-50 border-2 border-orange-400 text-orange-950 flex items-start gap-3 shadow-sm">
          <ShieldAlert className="w-6 h-6 text-orange-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-bold text-sm tracking-tight text-orange-900">
              SAFETY-CRITICAL DOMAIN ALERT: Readiness Status Gated
            </h3>
            <p className="text-xs text-orange-800 leading-relaxed">
              {safety_warning ||
                "This hardware concept interfaces with regulated medical, high-voltage, or automotive safety systems. Commercial readiness is blocked until formal review by a qualified licensed engineer."}
            </p>
          </div>
        </div>
      )}

      {/* Header Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">{project.title}</h1>
            <span
              className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                project.safety_flag
                  ? "bg-orange-100 text-orange-800 border border-orange-300"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {project.status.replace("_", " ")}
            </span>
            {project.is_published && (
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
                <Compass className="w-3 h-3" />
                <span>Showcase Active</span>
              </span>
            )}
            {project.video_url && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                <Video className="w-3 h-3" />
                <span>Demo Video Added</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Domain: <span className="font-semibold text-slate-700">{project.domain.replace("_", " ")}</span> &bull;
            Created {new Date(project.created_at).toLocaleDateString()}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Publish / Unpublish Toggle */}
          <button
            type="button"
            disabled={publishing}
            onClick={handleTogglePublish}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shadow-sm transition-colors ${
              project.is_published
                ? "bg-blue-50 text-blue-800 border border-blue-300 hover:bg-blue-100"
                : "bg-emerald-600 hover:bg-emerald-500 text-white"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{publishing ? "Updating..." : project.is_published ? "Unpublish from Showcase" : "Publish to Showcase"}</span>
          </button>

          {/* Video Attachment Button */}
          <button
            type="button"
            onClick={() => setShowVideoModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-sm transition-colors"
          >
            <Video className="w-3.5 h-3.5 text-purple-600" />
            <span>{project.video_url ? "Edit Demo Video" : "Attach Prototype Video"}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadReport}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 flex flex-wrap gap-1 text-xs font-semibold">
        {[
          { key: "requirements", label: "Requirements", icon: FileText },
          { key: "architecture", label: "Architecture", icon: Layers },
          { key: "bom", label: "BOM & Budget", icon: ShoppingBag },
          { key: "roadmap", label: "Roadmap", icon: Clock },
          { key: "risks", label: "Engineering Risks", icon: AlertTriangle },
          { key: "readiness", label: "DFM & Readiness", icon: CheckCircle },
          { key: "facilities", label: "Prototyping Facilities", icon: Building },
          { key: "feedback", label: `Client Modifications (${feedbacks.length})`, icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 transition-all ${
                isActive
                  ? "border-emerald-600 text-emerald-800 bg-white"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Requirements */}
      {activeTab === "requirements" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900">Functional &amp; Engineering Requirements</h2>
              <p className="text-xs text-slate-500">Generated systematically from user clarifications and domain rules</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
              {requirements.length} Requirements Total
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {requirements.map((r: any) => (
              <div key={r.id} className="py-3 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded ${
                        r.kind === "functional"
                          ? "bg-emerald-100 text-emerald-800"
                          : r.kind === "constraint"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {r.kind}
                    </span>
                    <span
                      className={`text-[9px] font-semibold uppercase px-1.5 py-0.2 rounded border ${
                        r.priority === "high"
                          ? "border-red-200 text-red-700 bg-red-50"
                          : r.priority === "medium"
                          ? "border-amber-200 text-amber-700 bg-amber-50"
                          : "border-slate-200 text-slate-600 bg-slate-50"
                      }`}
                    >
                      {r.priority} priority
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">source: {r.source_type}</span>
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed font-medium">{r.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Architecture */}
      {activeTab === "architecture" && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Subsystem Architecture Breakdown</h2>
              <p className="text-xs text-slate-500">Modular hardware architecture allocating requirements to physical domains</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subsystems.map((sub: any) => (
                <div key={sub.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-600" />
                    <h3 className="font-bold text-xs text-slate-900">{sub.name}</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{sub.purpose}</p>
                  {sub.maps_to_requirement_ids && sub.maps_to_requirement_ids.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-1">
                      {sub.maps_to_requirement_ids.map((reqId: string) => (
                        <span
                          key={reqId}
                          className="font-mono text-[9px] bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded"
                        >
                          {reqId.slice(0, 8)}...
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-slate-900">Inter-Subsystem Hardware Interfaces</h2>
            <div className="divide-y divide-slate-100">
              {interfaces.map((iface: any) => (
                <div key={iface.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800">{iface.from_subsystem}</span>
                    <span className="text-slate-400">&rarr;</span>
                    <span className="font-semibold text-slate-800">{iface.to_subsystem}</span>
                  </div>
                  <span className="text-slate-500 italic">{iface.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: BOM & Cost */}
      {activeTab === "bom" && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Closed-World Bill of Materials</h2>
                <p className="text-xs text-slate-500">
                  Every row links to a verified catalogue component. All totals are computed deterministically in code.
                </p>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded font-semibold self-start sm:self-center border border-emerald-200 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Verified Catalogue Market Prices</span>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <th className="py-2.5 px-3">Cat ID</th>
                    <th className="py-2.5 px-3">Component</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3">Unit Range (INR)</th>
                    <th className="py-2.5 px-3">Subtotal Range (INR)</th>
                    <th className="py-2.5 px-3">Role / Typical Use</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bom.items.map((item: any) => (
                    <tr key={item.component_id} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 font-mono text-slate-500">{item.component_id}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900">{item.name}</div>
                        <span className="text-[9px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                          verified INR price
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            disabled={saving || item.quantity <= 1}
                            onClick={() => handleUpdateBOMQty(item.id, item.quantity - 1)}
                            className="w-5 h-5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center font-bold text-xs disabled:opacity-30"
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-bold text-slate-800">{item.quantity}</span>
                          <button
                            disabled={saving || item.quantity >= 100}
                            onClick={() => handleUpdateBOMQty(item.id, item.quantity + 1)}
                            className="w-5 h-5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center font-bold text-xs disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">
                        ₹{item.unit_low_inr.toLocaleString()} - ₹{item.unit_high_inr.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">
                        ₹{item.total_low_inr.toLocaleString()} - ₹{item.total_high_inr.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 max-w-xs">{item.role_in_design}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Budget Breakdown & Allowances */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-slate-900">Configurable Prototype Allowances</h3>
              <p className="text-xs text-slate-500">
                Adjust engineering overhead margins. Totals recompute deterministically without LLM arithmetic.
              </p>
              <div className="space-y-3">
                {bom.allowances.map((allow: any, index: number) => (
                  <div key={allow.name} className="flex items-center justify-between text-xs p-2 rounded bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800">{allow.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-slate-500 text-[11px]">
                        ₹{allow.amount_low_inr.toLocaleString()} - ₹{allow.amount_high_inr.toLocaleString()}
                      </span>
                      <div className="flex items-center gap-1 font-mono">
                        <button
                          disabled={saving || allow.percent <= 0}
                          onClick={() => handleUpdateAllowance(index, Math.max(0, allow.percent - 2.5))}
                          className="w-5 h-5 rounded bg-slate-200 hover:bg-slate-300 font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-bold">{allow.percent}%</span>
                        <button
                          disabled={saving || allow.percent >= 50}
                          onClick={() => handleUpdateAllowance(index, Math.min(50, allow.percent + 2.5))}
                          className="w-5 h-5 rounded bg-slate-200 hover:bg-slate-300 font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">Deterministic Total</span>
                <div className="border-b border-slate-800 pb-3">
                  <span className="text-xs text-slate-400 block">Catalogue Components Base Subtotal</span>
                  <span className="text-lg font-mono font-bold text-slate-200">
                    ₹{bom.base_total_inr[0].toLocaleString()} - ₹{bom.base_total_inr[1].toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Total Prototype Budget (With Allowances)</span>
                  <div className="text-2xl font-mono font-extrabold text-emerald-400">
                    ₹{bom.grand_total_inr[0].toLocaleString()} - ₹{bom.grand_total_inr[1].toLocaleString()}
                  </div>
                  <span className="text-[10px] text-slate-400">Order-of-magnitude preliminary hardware budget</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800">
                <div className="text-[10px] text-amber-300/80 bg-slate-800 p-2 rounded border border-slate-700">
                  {bom.notice}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Roadmap */}
      {activeTab === "roadmap" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">Staged Prototyping Roadmap</h2>
          <div className="space-y-4">
            {roadmap.map((stage: any) => (
              <div key={stage.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50/40 flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {stage.position}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{stage.title}</span>
                    <span className="text-[10px] text-slate-500 font-medium">({stage.duration_note})</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{stage.deliverable}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Risks */}
      {activeTab === "risks" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">Technical &amp; Commercial Risk Register</h2>
            <p className="text-xs text-slate-500">Critical design failure modes and regulatory bottlenecks</p>
          </div>
          <div className="space-y-3">
            {risks.map((r: any) => (
              <div key={r.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/30 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                        r.severity === "high"
                          ? "bg-red-100 text-red-800"
                          : r.severity === "medium"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {r.severity} severity
                    </span>
                    <h3 className="font-bold text-xs text-slate-900">{r.title}</h3>
                  </div>
                  {r.needs_expert && (
                    <span className="text-[10px] font-semibold text-orange-700 bg-orange-100 px-2 py-0.5 rounded border border-orange-200">
                      Needs Qualified Engineer Review
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed pl-1">
                  <span className="font-semibold text-slate-800">Technical Rationale:</span> {r.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Readiness */}
      {activeTab === "readiness" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">Rule-Based DFM &amp; Readiness Checklist</h2>
            <p className="text-xs text-slate-500">Evaluated deterministically against 20+ hardware manufacturing rules</p>
          </div>
          <div className="divide-y divide-slate-100">
            {rule_findings.map((f: any) => (
              <div key={f.id} className="py-3 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-600">{f.rule_id}</span>
                    <span
                      className={`text-[9px] uppercase font-extrabold px-2 py-0.5 rounded ${
                        f.status === "pass"
                          ? "bg-emerald-100 text-emerald-800"
                          : f.status === "warn"
                          ? "bg-amber-100 text-amber-800"
                          : f.status === "fail"
                          ? "bg-red-100 text-red-800"
                          : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {f.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-800 font-medium">{f.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 7: Facilities */}
      {activeTab === "facilities" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">Public Prototyping &amp; Testing Facilities in India</h2>
            <p className="text-xs text-slate-500">
              Verified public shared infrastructure for booking equipment, fabrication time, and mentor assistance.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">I-STEM Portal</h3>
                  <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-semibold">
                    National
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Indian Science Technology and Engineering facilities Map. National web portal for reserving equipment time on publicly funded research and testing instruments across India.
                </p>
              </div>
              <a
                href="https://www.startupindia.gov.in/content/sih/en/i-stem.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 mt-3"
              >
                <span>Visit I-STEM Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">T-Works Hyderabad</h3>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold">
                    Hyderabad
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  India&apos;s largest prototyping centre. 78,000 sq ft facility with PCB fabrication, laser cutting, CNC machining, 3D printing, and non-discriminatory no-equity access policy.
                </p>
              </div>
              <a
                href="https://tworks.telangana.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 mt-3"
              >
                <span>Visit T-Works Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Tab 8: Client Feedback & Modification Requests */}
      {activeTab === "feedback" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Client Modification Requests</h2>
              <p className="text-xs text-slate-500">
                Incoming change requests from clients and explorers who reviewed your product on the showcase.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
              {feedbacks.length} Total Requests
            </span>
          </div>

          {feedbacks.length === 0 ? (
            <div className="py-12 text-center space-y-2 text-slate-400">
              <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs">No client modification requests received yet.</p>
              {!project.is_published && (
                <p className="text-[11px] text-emerald-600 font-semibold">
                  Publish this project to the Explore Showcase to allow clients to review and request modifications!
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className={`p-4 rounded-xl border space-y-3 ${
                    fb.status === "done"
                      ? "bg-emerald-50/30 border-emerald-300"
                      : fb.status === "in_progress"
                      ? "bg-amber-50/30 border-amber-300"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900">
                          {fb.client_company || fb.client_email}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(fb.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed font-medium">
                        &ldquo;{fb.comment}&rdquo;
                      </p>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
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

                  {/* If already resolved */}
                  {fb.status === "done" && (
                    <div className="p-3 bg-white rounded-lg border border-emerald-200 text-xs space-y-1.5">
                      <div className="font-semibold text-emerald-800 text-[11px] flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Resolved with Video Proof:</span>
                      </div>
                      {fb.manufacturer_response && (
                        <p className="text-slate-600">{fb.manufacturer_response}</p>
                      )}
                      {fb.video_url && (
                        <a
                          href={fb.video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-semibold text-[11px] underline"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>View Modification Video Proof</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}

                  {/* Action button to respond and attach video */}
                  {fb.status !== "done" && (
                    <div>
                      {respondingId === fb.id ? (
                        <div className="p-3 bg-white rounded-lg border border-slate-300 space-y-3 mt-2">
                          <h4 className="font-bold text-xs text-slate-800">
                            Fulfill Modifications &amp; Attach Video Proof
                          </h4>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Explanation of Changes Made
                            </label>
                            <textarea
                              rows={2}
                              value={responseText}
                              onChange={(e) => setResponseText(e.target.value)}
                              placeholder="e.g. Swapped battery pack to 24V 25Ah LiFePO4, adjusted motor mount..."
                              className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Prototype Demo Video URL (YouTube / Loom / Vimeo / MP4) *
                            </label>
                            <input
                              type="url"
                              value={responseVideo}
                              onChange={(e) => setResponseVideo(e.target.value)}
                              placeholder="https://www.youtube.com/watch?v=..."
                              className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setRespondingId(null)}
                              className="px-3 py-1.5 rounded text-xs border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={savingResponse}
                              onClick={() => handleResolveFeedback(fb.id, "done")}
                              className="px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 shadow-sm disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{savingResponse ? "Saving..." : "Mark Done & Notify Client"}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setRespondingId(fb.id);
                            setResponseText(fb.manufacturer_response || "");
                            setResponseVideo(fb.video_url || project.video_url || "");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Attach Video &amp; Mark Done</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Video Modal */}
      {showVideoModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-sm text-slate-900">Prototype Demo Video</h3>
              </div>
              <button
                onClick={() => setShowVideoModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveVideo} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Video URL (YouTube, Vimeo, Loom, or direct MP4) *
                </label>
                <input
                  type="url"
                  required
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full p-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Video Title (Optional)</label>
                <input
                  type="text"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="e.g. Field Trial Demo in Cotton Rows"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description / Proof Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={videoDesc}
                  onChange={(e) => setVideoDesc(e.target.value)}
                  placeholder="Highlight key demonstrated functionality, battery test or weed sensor accuracy..."
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowVideoModal(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingVideo}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{savingVideo ? "Saving..." : "Save Video"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
