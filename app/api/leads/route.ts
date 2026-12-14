import { NextRequest, NextResponse } from "next/server";
import { insertLead } from "@/lib/firestore-cms";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const CRM_USER_ID = process.env.CRM_ENQ_USER_ID || process.env.CRM_USER_ID || "EDUKYU_CRM_230500001";
const CRM_PASSWORD = process.env.CRM_ENQ_PASSWORD || process.env.CRM_PASSWORD || "12345";
const PUJARIWALA_API_KEY =
  process.env.CRM_ENQ_BOOKS_KEY ||
  process.env.ENQ_BOOKS_KEY ||
  process.env.PUJARIWALA_API_KEY ||
  "a990c4a560e5e76e07347f5b87fefe97";
const PUJARIWALA_API_URL =
  process.env.PUJARIWALA_API_URL ||
  "https://pujariwala.in/bai_crm_api_integrate/bai_crm_website_lead_post";

const ENQBOOKS_API_URL =
  process.env.CRM_ENQ_API_URL ||
  "https://edukyu.enqbooks.com/enqbooks_api/api/Crm_leads_insert";
const ENQBOOKS_API_METHOD = (process.env.CRM_ENQ_API_METHOD || "POST").toUpperCase();
const ENQBOOKS_ENABLED = (process.env.CRM_ENQ_ENABLED || "false").toLowerCase() === "true";

// Official DU SOL CRM identifiers (always enforced so leads go under DU SOL's name)
const DEFAULT_UNIVERSITY_NAME = process.env.CRM_UNIVERSITY_NAME || "Delhi University (DU SOL)";
const DEFAULT_UNIVERSITY_CODE = process.env.CRM_UNIVERSITY_CODE || "DU_SOL";
const DEFAULT_SOURCE_NAME = process.env.CRM_SOURCE_NAME || "WS_DUSOL";
const DEFAULT_SOURCE_ID = process.env.CRM_SOURCE_ID || "499";

// Comprehensive program name to CRM ID mapping from Edukyu CRM
const PROGRAM_MAPPING: Record<string, string> = {
  // Core DU SOL UG Programs
  "BA": "P0062",
  "Bachelor of Arts": "P0062",
  "Bachelor of Arts (BA)": "P0062",
  "Bachelor of Arts (BA) Programme": "P0062",
  "B.A": "P0062",
  "Distance BA from DU SOL": "P0062",
  "BCOM": "P0038",
  "Bachelor of Commerce": "P0038",
  "Bachelor of Commerce (B.Com)": "P0038",
  "BCom": "P0038",
  "B.Com": "P0038",
  "Distance BCom from DU SOL": "P0038",
  "BBA": "P0016",
  "Bachelor of Business Administration": "P0016",
  "Bachelor of Business Administration (BBA)": "P0016",
  "Distance BBA from DU SOL": "P0016",
  "BMS": "P0020",
  "Bachelor of Management Studies": "P0020",
  "Bachelor of Management Studies (BMS)": "P0020",
  "Distance BMS from DU SOL": "P0020",
  "BCA": "P0039",
  "Bachelor of Computer Application": "P0039",
  "Bachelor of Computer Application (BCA)": "P0039",
  "BLIS": "P0072",
  "BLISc": "P0072",
  "Bachelor of Library and Information Science": "P0072",
  "Bachelor of Library and Information Science (BLIS)": "P0072",
  "Distance BLIS from DU SOL": "P0072",
  "BTech": "P0072",
  "B.Tech": "P0072",
  "Bachelor of Technology": "P0072",
  "Bachelor of Technology (B.Tech)": "P0072",

  // Core DU SOL PG Programs
  "MBA": "P0314",
  "Master of Business Administration": "P0314",
  "Master of Business Administration (MBA)": "P0314",
  "Distance MBA from DU SOL": "P0314",
  "MBA in General Management": "P0040",
  "MCOM": "P0034",
  "MCom": "P0034",
  "M.Com": "P0034",
  "Master of Commerce": "P0034",
  "Master of Commerce (M.Com)": "P0034",
  "Distance MCOM from DU SOL": "P0034",
  "MA": "P0330",
  "Master of Arts": "P0330",
  "Master of Arts (MA)": "P0330",
  "Distance MA from DU SOL": "P0330",
  "MLIS": "P0068",
  "MLISc": "P0068",
  "Master of Library and Information Science": "P0068",
  "Master of Library and Information Science (MLIS)": "P0068",
  "Distance MLIS from DU SOL": "P0068",
  "MJMC": "P0035",
  "Master of Journalism and Mass Communication": "P0035",
  "Master of Journalism and Mass Communication (MJMC)": "P0035",
  "MA (JMC)": "P0035",

  // MBA Specializations
  "MBA in Information Technology": "P0008",
  "MBA (ITM) Information Technology": "P0008",
  "MBA in Business Analytics": "P0002",
  "MBA (BAM) Business Analytics Management": "P0002",
  "MBA (BA) Business Analytics": "P0043",
  "MBA in Human Resource Management": "P0006",
  "MBA (HRM) Human Resource Management": "P0006",
  "MBA in Finance Management": "P0007",
  "MBA (FM) Finance Management": "P0007",
  "MBA in Marketing Management": "P0005",
  "MBA (MM) Marketing Management": "P0005",
  "MBA in Operations Management": "P0010",
  "MBA (OM) Operations Management": "P0010",
  "MBA in Project Management": "P0009",
  "MBA (PM) Project Management": "P0009",
  "MBA in International Business Management": "P0012",
  "MBA (IBM) International Business Management": "P0012",
  "MBA in Supply Chain Management": "P0028",
  "MBA (SCM) Supply Chain Management": "P0028",
  "MBA in Retail Management": "P0027",
  "MBA (RM) Retail Management": "P0027",
  "MBA in Hospital Administration": "P0281",
  "MBA (HM) Healthcare Management": "P0281",
  "MBA in International Trade": "P0173",
  "MBA (ITM) International Trade Management": "P0173",
  "MBA in Rural Management": "P0015",
  "MBA in Business Management": "P0170",
};

function resolveProgramId(courseName?: string): string {
  if (!courseName) return "SD00000002";
  const trimmed = courseName.trim();
  if (PROGRAM_MAPPING[trimmed]) return PROGRAM_MAPPING[trimmed];

  const lower = trimmed.toLowerCase();
  const entries = Object.entries(PROGRAM_MAPPING);

  // 1. Exact case-insensitive match first
  for (const [key, code] of entries) {
    if (lower === key.toLowerCase()) {
      return code;
    }
  }

  // 2. Longest-key-first substring/word-boundary match (prevents "BA"/"MA" matching "MBA" or "Bachelor...")
  const sorted = [...entries].sort((a, b) => b[0].length - a[0].length);
  for (const [key, code] of sorted) {
    const keyLower = key.toLowerCase();
    if (keyLower.length <= 4) {
      const escaped = keyLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`\\b${escaped}\\b`, "i").test(lower)) {
        return code;
      }
    } else if (lower.includes(keyLower)) {
      return code;
    }
  }
  return "SD00000002";
}

function sanitizeText(val: unknown): string {
  if (typeof val !== "string") return String(val || "").trim();
  return val.replace(/[\r\n\t]+/g, " ").trim().substring(0, 250);
}

// ---------------- POST /api/leads ----------------
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = sanitizeText(body.name || body.fullName);
    const rawMobile = String(body.mobile || body.phone || "");
    const mobile = rawMobile.replace(/\D/g, "").slice(-10);
    const email = sanitizeText(body.email);
    const course = sanitizeText(body.course || body.programme || body.program || "DU SOL Admission");
    const city = sanitizeText(body.city || body.state || "Delhi NCR");
    const state = sanitizeText(body.state || body.city || "Delhi NCR");
    const university_name = DEFAULT_UNIVERSITY_NAME;
    const university_code = DEFAULT_UNIVERSITY_CODE;
    const source_name = DEFAULT_SOURCE_NAME;
    const source_id = DEFAULT_SOURCE_ID;
    const form_source = sanitizeText(body.form_source || body.source || "website_form");
    const supplier_id = sanitizeText(body.supplier_id || "");

    const referer = req.headers.get("referer") || "";
    const page_url = sanitizeText(body.page_url || referer || (req.headers.get("host") ? `https://${req.headers.get("host")}` : ""));

    // Validation
    if (!name || name.length < 2) {
      return NextResponse.json({ success: false, message: "Please provide a valid full name." }, { status: 400 });
    }
    if (!mobile || mobile.length !== 10) {
      return NextResponse.json({ success: false, message: "Please provide a valid 10-digit mobile number." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, message: "Please provide a valid email address." }, { status: 400 });
    }
    if (!course || course === "Select Course") {
      return NextResponse.json({ success: false, message: "Please select the course you are interested in." }, { status: 400 });
    }
    if (!state || state === "Select your state") {
      return NextResponse.json({ success: false, message: "Please select your current state / region." }, { status: 400 });
    }

    const prog_id = resolveProgramId(course);

    // 1. Prepare CRM Payload
    const crmPayload = {
      user_id: CRM_USER_ID,
      password: CRM_PASSWORD,
      name,
      mobile,
      email,
      city,
      university_name,
      university_code,
      prog_id,
      prog_name: course,
      enquiry_product: course,
      source_name,
      source_id,
      supplier_id,
      data_from: page_url,
      page_url,
      selected_challenges: body.selected_challenges || "",
    };

    // 2. Insert into Firestore First (Guarantees no lead loss)
    let leadId = "";
    try {
      const res = await insertLead({
        name,
        mobile,
        email,
        city,
        state,
        course,
        programme: course,
        prog_id,
        university_name,
        university_code,
        source_name,
        source_id,
        form_source,
        supplier_id,
        page_url,
        data_from: page_url,
        crm_status: "pending",
        status: "new",
      });
      leadId = res.id;
    } catch (fsErr) {
      console.error("[leads API] Failed to save lead to Firestore:", fsErr);
    }

    // 3. Forward to Pujariwala CRM API (Bai CRM)
    let crmSuccess = false;
    let crmLeadId = "";
    let crmMsg = "";

    try {
      const crmRes = await fetch(PUJARIWALA_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ENQ-BOOKS-KEY": PUJARIWALA_API_KEY,
        },
        body: JSON.stringify(crmPayload),
      });

      const crmText = await crmRes.text();
      let crmData: {
        status?: string | boolean;
        success?: boolean;
        lead_id?: string;
        message?: string;
      } | null = null;
      try {
        crmData = JSON.parse(crmText) as {
          status?: string | boolean;
          success?: boolean;
          lead_id?: string;
          message?: string;
        };
      } catch {}

      const isExplicitCrmError =
        crmData &&
        (crmData.status === "error" ||
          crmData.status === "failed" ||
          crmData.status === false ||
          crmData.success === false);

      if (
        crmRes.ok &&
        !isExplicitCrmError &&
        (crmData?.status === "success" || crmData?.success === true || crmRes.status === 200)
      ) {
        crmSuccess = true;
        crmLeadId = crmData?.lead_id || "";
        crmMsg = crmData?.message || "Lead data inserted successfully into CRM";
      } else {
        crmMsg = crmData?.message || crmText || `HTTP ${crmRes.status}`;
      }
    } catch (crmErr: unknown) {
      console.error("[leads API] Pujariwala CRM dispatch error:", crmErr);
      crmMsg = crmErr instanceof Error ? crmErr.message : "Network error while connecting to CRM";
    }

    // 4. Optional Enqbooks forward
    if (ENQBOOKS_ENABLED) {
      try {
        await fetch(ENQBOOKS_API_URL, {
          method: ENQBOOKS_API_METHOD,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(crmPayload),
        });
      } catch (enqErr) {
        console.error("[leads API] Enqbooks CRM error:", enqErr);
      }
    }

    // 5. Update Firestore lead with sync result if leadId exists
    if (leadId) {
      try {
        const { getDb } = await import("@/lib/firebase-admin");
        const db = getDb();
        if (db) {
          await db.collection("crm_leads").doc(leadId).update({
            crm_status: crmSuccess ? "synced" : "failed",
            crm_lead_id: crmLeadId || null,
            crm_response: crmMsg || null,
            synced_at: new Date().toISOString(),
          });
        }
      } catch (uErr) {
        console.error("[leads API] Could not update sync status in Firestore:", uErr);
      }
    }

    console.log(`[Lead Captured] Name: ${name}, Mobile: ${mobile}, Course: ${course}, Source: ${source_name}/${source_id} (${form_source}), DB: ${Boolean(leadId)}, CRM Synced: ${crmSuccess}`);

    if (!leadId && !crmSuccess) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to submit your enquiry right now. Please try again or call our helpline.",
          crmError: crmMsg || undefined,
        },
        {
          status: 502,
          headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate",
          },
        }
      );
    }

    const refId = leadId || `DUSOL-2026-${Math.floor(100000 + Math.random() * 900000)}`;

    return NextResponse.json(
      {
        success: true,
        message: "Enquiry submitted successfully. An official counselor will connect with you shortly.",
        leadId,
        refId,
        crmSynced: crmSuccess,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error: unknown) {
    console.error("[leads API] Unhandled exception:", error);
    const message = error instanceof Error ? error.message : "Failed to process lead submission.";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
