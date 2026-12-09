"use client";

import React, { useState, useEffect, useCallback } from "react";
import { AdminLayoutWrapper } from "@/components/admin/AdminLayoutWrapper";
import {
  BarChart3,
  TrendingUp,
  Users,
  FileText,
  Globe,
  Activity,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

interface AnalyticsTimelinePoint {
  date: string;
  inquiries: number;
  conversions: number;
}

interface AnalyticsFunnelStep {
  stage: string;
  count: number;
  color: string;
}

interface AnalyticsProgramStat {
  name: string;
  count: number;
  percentage: number;
}

interface AnalyticsSourceStat {
  name: string;
  percentage: number;
  count: number;
}

interface AnalyticsGeographicStat {
  state: string;
  count: number;
}

interface ContentBreakdownItem {
  label: string;
  published: number;
  total: number;
}

interface AnalyticsData {
  period: string;
  overview: {
    totalPublishedContent: number;
    totalInquiries: number;
    conversionRate: string;
    convertedStudents: number;
    crmSyncedCount: number;
    activeTeamMembers: number;
  };
  timeline: AnalyticsTimelinePoint[];
  funnel: AnalyticsFunnelStep[];
  topPrograms: AnalyticsProgramStat[];
  leadSources: AnalyticsSourceStat[];
  geographic: AnalyticsGeographicStat[];
  contentBreakdown: ContentBreakdownItem[];
}

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState("7d");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData | null>(null);

  const loadAnalytics = useCallback(async (selectedPeriod: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/analytics?period=${selectedPeriod}`);
      if (res.ok) {
        const json = await res.json();
        setData(json as AnalyticsData);
      }
    } catch (e) {
      console.error("Failed to fetch analytics:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/analytics?period=${period}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json) setData(json as AnalyticsData);
      })
      .catch((e) => console.error("Failed to fetch analytics:", e))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  const maxDailyInquiries = Math.max(
    ...(data?.timeline.map((t) => t.inquiries) || [0]),
    1
  );

  return (
    <AdminLayoutWrapper
      title="Portal Analytics & Metrics"
      subtitle="Live DU SOL Firestore metrics from admission forms, programs, blogs, and news"
    >
      <div className="space-y-6">
        {/* Top Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#652a7c] flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                DU SOL Live Database Analytics
              </h2>
              <p className="text-[11px] text-slate-500">
                100% real counts directly computed from Cloud Firestore records
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex bg-slate-100 p-1 rounded-xl">
              {[
                { id: "7d", label: "7 Days" },
                { id: "30d", label: "30 Days" },
                { id: "90d", label: "90 Days" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPeriod(p.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    period === p.id
                      ? "bg-[#652a7c] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void loadAnalytics(period)}
              disabled={loading}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
              title="Refresh Analytics"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
              <span>Live CMS Pages</span>
              <FileText className="w-4 h-4 text-[#652a7c]" />
            </div>
            <div className="text-3xl font-black text-slate-900 mt-2">
              {data?.overview.totalPublishedContent ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Published Programs, Blogs &amp; News
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
              <span>Form Inquiries ({period})</span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-3xl font-black text-slate-900 mt-2">
              {data?.overview.totalInquiries ?? 0}
            </div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {data?.overview.crmSyncedCount ?? 0} synced to CRM
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
              <span>Enrolled Students</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-black text-emerald-700 mt-2">
              {data?.overview.convertedStudents ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Marked enrolled in Firestore
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
              <span>Lead Conversion Rate</span>
              <BarChart3 className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-3xl font-black text-[#652a7c] mt-2">
              {data?.overview.conversionRate ?? "0.0%"}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {data?.overview.activeTeamMembers ?? 1} active team account(s)
            </div>
          </div>
        </div>

        {/* Main Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Inquiries & Conversions Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Daily Form Submissions &amp; Enrollments
                </h3>
                <p className="text-xs text-slate-500">
                  Actual daily Firestore `crm_leads` counts over {period}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-semibold">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#652a7c]" />
                  Inquiries
                </span>
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                  Enrolled
                </span>
              </div>
            </div>

            {loading && !data ? (
              <div className="h-56 flex items-center justify-center text-xs text-slate-400">
                Loading analytics...
              </div>
            ) : (
              <div className="h-56 flex items-end gap-1.5 pt-6 overflow-x-auto">
                {(data?.timeline || []).slice(-14).map((pt, idx) => {
                  const iHeight =
                    pt.inquiries > 0
                      ? Math.max(12, Math.round((pt.inquiries / maxDailyInquiries) * 100))
                      : 4;
                  const cHeight =
                    pt.conversions > 0
                      ? Math.max(12, Math.round((pt.conversions / maxDailyInquiries) * 100))
                      : 0;
                  return (
                    <div
                      key={idx}
                      className="flex-1 min-w-[28px] flex flex-col items-center gap-1.5 group"
                    >
                      <div className="w-full h-44 flex items-end justify-center gap-0.5">
                        <div
                          className={`w-3 sm:w-4 rounded-t-md transition-all ${
                            pt.inquiries > 0
                              ? "bg-[#652a7c]/85 group-hover:bg-[#652a7c]"
                              : "bg-slate-200"
                          }`}
                          style={{ height: `${iHeight}%` }}
                          title={`${pt.date}: ${pt.inquiries} inquiries`}
                        />
                        {cHeight > 0 && (
                          <div
                            className="w-2 sm:w-2.5 rounded-t-md bg-emerald-500"
                            style={{ height: `${cHeight}%` }}
                            title={`${pt.date}: ${pt.conversions} enrolled`}
                          />
                        )}
                      </div>
                      <span className="text-[9px] font-medium text-slate-400 truncate max-w-full">
                        {pt.date}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Admission Funnel */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Lead Stage Breakdown</h3>
              <p className="text-xs text-slate-500">Live Firestore lead statuses</p>
            </div>
            <div className="space-y-3.5 pt-1">
              {(data?.funnel || []).map((step) => {
                const maxStep = Math.max(data?.funnel[0]?.count || 1, 1);
                const pct = Math.max(6, Math.round((step.count / maxStep) * 100));
                return (
                  <div key={step.stage} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">{step.stage}</span>
                      <span className="font-mono font-bold text-slate-900">{step.count}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${step.color}`}
                        style={{ width: `${step.count === 0 ? 0 : pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Top DU SOL Programs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Top Enquired Programs</h3>
            {(data?.topPrograms || []).length === 0 ? (
              <p className="text-xs text-slate-400 py-4">
                No program inquiry data recorded in this timeframe.
              </p>
            ) : (
              <div className="space-y-3">
                {(data?.topPrograms || []).map((prog) => (
                  <div key={prog.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 truncate pr-2">
                        {prog.name}
                      </span>
                      <span className="font-bold text-[#652a7c] shrink-0">
                        {prog.count} ({prog.percentage}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#652a7c]"
                        style={{ width: `${prog.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Real Form Sources */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Form Source Breakdown</h3>
            {(data?.leadSources || []).length === 0 ? (
              <p className="text-xs text-slate-400 py-4">
                No form submission sources recorded in this timeframe.
              </p>
            ) : (
              <div className="space-y-3">
                {(data?.leadSources || []).map((src) => (
                  <div key={src.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 truncate pr-2">{src.name}</span>
                      <span className="font-mono font-bold text-slate-900 shrink-0">
                        {src.count} ({src.percentage}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${src.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CMS Content Coverage & Regional Distribution */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">CMS Content Summary</h3>
              <div className="space-y-2">
                {(data?.contentBreakdown || []).map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{item.label}</span>
                    <span className="font-mono font-bold text-slate-900">
                      {item.published} / {item.total}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#652a7c]" />
                Lead Locations
              </h4>
              {(data?.geographic || []).length === 0 ? (
                <p className="text-xs text-slate-400">No regional lead data in this timeframe.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {(data?.geographic || []).map((g) => (
                    <span
                      key={g.state}
                      className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-700"
                    >
                      {g.state}: <strong className="text-[#652a7c]">{g.count}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayoutWrapper>
  );
}
