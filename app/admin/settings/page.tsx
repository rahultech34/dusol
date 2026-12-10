"use client";

import React, { useEffect, useState } from "react";
import { Settings, Save, CheckCircle2, AlertCircle, Globe, Loader2 } from "lucide-react";
import { AdminLayoutWrapper } from "@/components/admin/AdminLayoutWrapper";
import type { SiteSettings } from "@/lib/types";

export default function AdminSettingsPage() {
  const [siteName, setSiteName] = useState("DU SOL Portal · School of Open Learning");
  const [helplineNumber, setHelplineNumber] = useState("+91 11 2700 8300");
  const [admissionsOpen, setAdmissionsOpen] = useState(true);
  const [academicSession, setAcademicSession] = useState("2026-2027");
  const [supportEmail, setSupportEmail] = useState("admissions@dusol.ac.in");
  const [campusAddress, setCampusAddress] = useState(
    "5, Cavalry Lines, University of Delhi, Delhi - 110007"
  );
  const [socialLinks, setSocialLinks] = useState({
    facebook: "",
    twitter: "",
    instagram: "",
    youtube: "",
    linkedin: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.settings) return;
        const s = data.settings as SiteSettings;
        if (s.portalName) setSiteName(s.portalName);
        if (s.helplineNumber) setHelplineNumber(s.helplineNumber);
        if (typeof s.admissionsOpen === "boolean") setAdmissionsOpen(s.admissionsOpen);
        if (s.academicSession) setAcademicSession(s.academicSession);
        if (s.supportEmail) setSupportEmail(s.supportEmail);
        if (s.campusAddress) setCampusAddress(s.campusAddress);
        if (s.socialLinks) {
          setSocialLinks({
            facebook: s.socialLinks.facebook || "",
            twitter: s.socialLinks.twitter || "",
            instagram: s.socialLinks.instagram || "",
            youtube: s.socialLinks.youtube || "",
            linkedin: s.socialLinks.linkedin || "",
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          portalName: siteName,
          helplineNumber,
          admissionsOpen,
          academicSession,
          supportEmail,
          campusAddress,
          socialLinks,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save settings.");
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 3500);
      }
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayoutWrapper
      title="Global Portal Settings"
      subtitle="Configure persistent site-wide admissions metadata, contact details, and social profiles"
    >
      <div className="max-w-4xl space-y-6">
        {saved && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-3 font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Global DU SOL settings saved to Cloud Firestore!</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center gap-3 font-semibold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-xs text-slate-500">
            Loading persisted portal settings...
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Settings className="w-5 h-5 text-[#652a7c]" />
                <h3 className="text-base font-bold text-slate-900">General Information</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Portal Brand Name
                  </label>
                  <input
                    type="text"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#652a7c] text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Current Academic Session
                  </label>
                  <input
                    type="text"
                    value={academicSession}
                    onChange={(e) => setAcademicSession(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#652a7c] text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Support Helpline Phone
                  </label>
                  <input
                    type="text"
                    value={helplineNumber}
                    onChange={(e) => setHelplineNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#652a7c] text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Official Support Email
                  </label>
                  <input
                    type="email"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#652a7c] text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Campus Address
                  </label>
                  <input
                    type="text"
                    value={campusAddress}
                    onChange={(e) => setCampusAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#652a7c] text-xs sm:text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={admissionsOpen}
                    onChange={(e) => setAdmissionsOpen(e.target.checked)}
                    className="w-4 h-4 rounded text-[#652a7c] focus:ring-[#652a7c]"
                  />
                  <span className="text-xs sm:text-sm font-bold text-slate-900">
                    Admissions {academicSession} Open (Active banner &amp; live registration status)
                  </span>
                </label>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Globe className="w-5 h-5 text-[#652a7c]" />
                <h3 className="text-base font-bold text-slate-900">Social Media Links</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(["facebook", "instagram", "youtube", "twitter", "linkedin"] as const).map(
                  (platform) => (
                    <div key={platform}>
                      <label className="block text-xs font-bold text-slate-600 capitalize mb-1.5">
                        {platform} URL
                      </label>
                      <input
                        type="text"
                        value={socialLinks[platform]}
                        onChange={(e) =>
                          setSocialLinks((prev) => ({ ...prev, [platform]: e.target.value }))
                        }
                        placeholder={`https://${platform}.com/...`}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 outline-none focus:border-[#652a7c] text-xs font-mono"
                      />
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#652a7c] hover:bg-[#522166] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#652a7c]/20 cursor-pointer disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{saving ? "Saving..." : "Save Global Settings"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayoutWrapper>
  );
}
