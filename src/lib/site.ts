/**
 * Single source of truth for TibaHub marketing site configuration.
 * Update bracket placeholders / env vars before deploying to production.
 */
export const SITE = {
  name: "TibaHub",
  fullName: "TibaHub HMS",
  legalName: "ReFos Technologies Ltd",
  siteUrl: (import.meta.env.PUBLIC_SITE_URL as string | undefined) || "https://tibahub.co.ke",
  appUrl: (import.meta.env.PUBLIC_APP_URL as string | undefined) || "http://localhost:5173",
  salesEmail: (import.meta.env.PUBLIC_SALES_EMAIL as string | undefined) || "refostechnologies@gmail.com",
  supportEmail: (import.meta.env.PUBLIC_SUPPORT_EMAIL as string | undefined) || "vichtech256@gmail.com",
  phoneDisplay: "+254 758 011 764",
  whatsappDigits: "254758011764",
  location: "Kisii, Kenya",
  /**
   * Discrepancy noted in Phase 1 audit:
   * - system_settings_store.json has default_trial_days = 14
   * - PublicHospitalOnboardPage.tsx & TenantOnboardIn default to 30
   * Confirm final value before launch.
   */
  trialDays: 30,
  trialNote: "Placeholder: confirm 14 vs 30 days (app currently shows both in different files).",
};

export interface PlanInfo {
  id: "starter" | "standard" | "enterprise";
  name: string;
  baseMonthlyKes: number;
  perVisitKes: number;
  perShaClaimKes: number;
  summary: string;
  includes: string[];
}

/** Values read directly from backend/app/platform/devpanel_router.py:869 & PublicHospitalOnboardPage.tsx */
export const PLANS: PlanInfo[] = [
  {
    id: "starter",
    name: "Clinic Starter",
    baseMonthlyKes: 10000,
    perVisitKes: 0,
    perShaClaimKes: 0,
    summary: "Outpatient clinics, laboratory and pharmacy.",
    includes: [
      "Reception, queues & triage",
      "Consultation notes & prescriptions",
      "Laboratory orders & verified results",
      "Pharmacy dispensing & batch-tracked stock",
      "Cashier billing, receipts & reports",
    ],
  },
  {
    id: "standard",
    name: "Hospital Standard",
    baseMonthlyKes: 25000,
    perVisitKes: 15,
    perShaClaimKes: 0,
    summary: "Outpatient, inpatient wards and M-Pesa billing.",
    includes: [
      "Everything in Clinic Starter",
      "Inpatient wards & beds",
      "M-Pesa billing settings & reconciliation",
      "Cashier shift open/close controls",
      "Staff roster & attendance tracking",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise Network",
    baseMonthlyKes: 65000,
    perVisitKes: 15,
    perShaClaimKes: 25,
    summary: "Larger hospitals preparing for SHA claims workflows.",
    includes: [
      "Everything in Hospital Standard",
      "Role-based access & audit log controls",
      "Owner & management reporting dashboards",
      "SHA / SHIF module (simulation mode until UAT sign-off)",
    ],
  },
];

export const onboardUrl = (plan?: PlanInfo["id"]) =>
  `${SITE.appUrl.replace(/\/$/, "")}/onboard${plan ? `?plan=${plan}` : ""}`;

export const loginUrl = () => `${SITE.appUrl.replace(/\/$/, "")}/login`;

export const whatsappUrl = (text = "Hello TibaHub, I would like a demo for my clinic/hospital.") =>
  `https://wa.me/${SITE.whatsappDigits}?text=${encodeURIComponent(text)}`;
