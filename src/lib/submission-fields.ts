export type SummaryRow = { label: string; value: string };
export type SummarySection = { title: string; rows: SummaryRow[] };

const LIKERT: Record<string, string> = {
  "1": "1 — Strongly Disagree",
  "2": "2 — Disagree",
  "3": "3 — Neutral",
  "4": "4 — Agree",
  "5": "5 — Strongly Agree",
};

const CHALLENGES: { key: string; label: string }[] = [
  { key: "expediteOrders", label: "We frequently expedite orders." },
  {
    key: "longLeadTimes",
    label: "Customer lead times are longer than we would like.",
  },
  {
    key: "highWip",
    label: "Work-in-process inventory is higher than desired.",
  },
  { key: "movingBottlenecks", label: "Bottlenecks move between departments." },
  {
    key: "unevenResourceLoad",
    label: "Some resources are overloaded while others remain idle.",
  },
  {
    key: "changingPriorities",
    label: "Production priorities change frequently.",
  },
  {
    key: "unpredictableDelivery",
    label: "We struggle to predict realistic delivery dates.",
  },
  { key: "difficultCapacityPlanning", label: "Capacity planning is difficult." },
  {
    key: "missDeliveriesDespiteUtilization",
    label: "We have good equipment utilization but still miss deliveries.",
  },
  {
    key: "overtimeToMeetCommitments",
    label: "We often add overtime to meet commitments.",
  },
  {
    key: "unsureBiggestImpact",
    label: "We are unsure which improvement project will have the biggest impact.",
  },
];

function dash(value: unknown): string {
  if (Array.isArray(value)) {
    const items = value.map(String).filter(Boolean);
    return items.length ? items.join(", ") : "None selected";
  }
  const t = String(value ?? "").trim();
  return t || "—";
}

function likert(value: unknown): string {
  const t = String(value ?? "").trim();
  if (!t) return "—";
  return LIKERT[t] || t;
}

export const CONTACT_FIELDS: { key: string; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Work email" },
  { key: "company", label: "Company" },
  { key: "role", label: "Role" },
  { key: "problem", label: "What is going wrong" },
  { key: "created_at", label: "Submitted" },
  { key: "message_id", label: "Email message ID" },
];

export function requestSections(
  payload: Record<string, unknown> | null | undefined,
): SummarySection[] {
  const form = payload || {};
  return [
    {
      title: "Basic information",
      rows: [
        { label: "Name", value: dash(form.name) },
        { label: "Company", value: dash(form.company) },
        { label: "Company location", value: dash(form.companyLocation) },
        { label: "Work email", value: dash(form.email) },
        { label: "Phone", value: dash(form.phone) },
        { label: "Role", value: dash(form.role) },
      ],
    },
    {
      title: "Company profile",
      rows: [
        { label: "Industry", value: dash(form.industry) },
        { label: "Industry (other)", value: dash(form.industryOther) },
        { label: "Annual revenue", value: dash(form.annualRevenue) },
        { label: "Number of employees", value: dash(form.employeeCount) },
      ],
    },
    {
      title: "Manufacturing environment",
      rows: [
        { label: "Unique routing paths", value: dash(form.routingPaths) },
        { label: "Shared equipment", value: dash(form.sharedEquipment) },
        {
          label: "Schedule change frequency",
          value: dash(form.scheduleChangeFrequency),
        },
      ],
    },
    {
      title: "Operational challenges",
      rows: CHALLENGES.map((field) => ({
        label: field.label,
        value: likert(form[field.key]),
      })),
    },
    {
      title: "Current planning process",
      rows: [
        { label: "ERP", value: dash(form.erpSystem) },
        { label: "ERP (other)", value: dash(form.erpSystemOther) },
        { label: "Scheduling method", value: dash(form.schedulingMethod) },
        { label: "Metrics monitored", value: dash(form.metricsMonitored) },
      ],
    },
    {
      title: "Data availability",
      rows: [
        { label: "Routing information", value: dash(form.routingInformation) },
        {
          label: "Standard run & setup times",
          value: dash(form.standardRunSetupTimes),
        },
        {
          label: "Can production data be exported?",
          value: dash(form.productionDataExport),
        },
      ],
    },
    {
      title: "Business objectives",
      rows: [{ label: "Top priorities", value: dash(form.topPriorities) }],
    },
  ];
}
