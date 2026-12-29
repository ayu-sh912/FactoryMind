const generateInitialSeries = (baseTemp, baseVib, basePower) => {
  const now = Date.now();
  return Array.from({ length: 16 }, (_, i) => {
    const t = new Date(now - (15 - i) * 3000);
    return {
      time: t.toLocaleTimeString("en-IN", { hour12: false, minute: "2-digit", second: "2-digit" }),
      temperature: Number((baseTemp + (Math.random() * 2.4 - 1.2)).toFixed(1)),
      vibration: Number((baseVib + (Math.random() * 0.4 - 0.2)).toFixed(2)),
      powerKw: Number((basePower + (Math.random() * 3 - 1.5)).toFixed(1)),
    };
  });
};

export const INITIAL_MACHINES = [
  {
    id: "M-01",
    name: "CNC Milling Cell A1",
    line: "Line 01 — Precision Machining",
    status: "ONLINE",
    healthScore: 96,
    temperature: 62.4,
    vibration: 1.42,
    rpm: 4200,
    powerKw: 18.6,
    uptime: "142h 18m",
    lastMaintenance: "2026-12-12",
    firmware: "v4.12.0-ind",
    telemetryHistory: generateInitialSeries(62.4, 1.42, 18.6),
  },
  {
    id: "M-02",
    name: "Hydraulic Press B2",
    line: "Line 01 — Forming & Stamping",
    status: "WARNING",
    healthScore: 74,
    temperature: 81.8,
    vibration: 3.65,
    rpm: 1150,
    powerKw: 34.2,
    uptime: "89h 40m",
    lastMaintenance: "2026-11-28",
    firmware: "v4.11.4-ind",
    telemetryHistory: generateInitialSeries(81.8, 3.65, 34.2),
  },
  {
    id: "M-03",
    name: "Robotic Weld Station C1",
    line: "Line 02 — Chassis Assembly",
    status: "ONLINE",
    healthScore: 93,
    temperature: 55.1,
    vibration: 0.95,
    rpm: 2800,
    powerKw: 22.1,
    uptime: "210h 05m",
    lastMaintenance: "2026-12-18",
    firmware: "v4.12.0-ind",
    telemetryHistory: generateInitialSeries(55.1, 0.95, 22.1),
  },
  {
    id: "M-04",
    name: "Automated Packaging Unit D4",
    line: "Line 03 — Final Dispatch",
    status: "CRITICAL",
    healthScore: 48,
    temperature: 92.3,
    vibration: 4.88,
    rpm: 610,
    powerKw: 14.9,
    uptime: "19h 12m",
    lastMaintenance: "2026-10-30",
    firmware: "v4.10.9-ind",
    telemetryHistory: generateInitialSeries(92.3, 4.88, 14.9),
  },
];

export const INITIAL_ALERTS = [
  {
    id: "ALT-904",
    machineId: "M-04",
    severity: "CRITICAL",
    title: "Spindle Bearing Thermal & Vibration Breach",
    metric: "92.3°C / 4.88 mm/s",
    timestamp: new Date(Date.now() - 120000).toISOString(),
    acknowledged: false,
  },
  {
    id: "ALT-903",
    machineId: "M-02",
    severity: "WARNING",
    title: "Hydraulic Oil Pressure Drift (+11%)",
    metric: "81.8°C / 3.65 mm/s",
    timestamp: new Date(Date.now() - 480000).toISOString(),
    acknowledged: false,
  },
  {
    id: "ALT-902",
    machineId: "M-01",
    severity: "ONLINE",
    title: "Calibration Cycle Completed Within Tolerance",
    metric: "62.4°C / 1.42 mm/s",
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    acknowledged: true,
  },
];

export const INITIAL_PRODUCTION = {
  shift: "SHIFT-B (14:00 - 22:00)",
  oee: 84.6,
  availability: 91.2,
  performance: 94.0,
  quality: 98.7,
  unitsProduced: 1420,
  targetUnits: 1650,
  defectRate: 1.3,
  hourlyOutput: [
    { hour: "14:00", actual: 235, target: 240 },
    { hour: "15:00", actual: 242, target: 240 },
    { hour: "16:00", actual: 228, target: 240 },
    { hour: "17:00", actual: 246, target: 240 },
    { hour: "18:00", actual: 231, target: 240 },
    { hour: "19:00", actual: 238, target: 240 },
  ],
};

export const INITIAL_INVENTORY = [
  { sku: "RAW-AL-6061", name: "Aluminum Alloy Billet 6061", stock: 420, minThreshold: 200, unit: "kg", status: "OPTIMAL" },
  { sku: "CMP-BRG-7208", name: "Angular Contact Spindle Bearing", stock: 6, minThreshold: 12, unit: "pcs", status: "LOW_STOCK" },
  { sku: "CON-WLD-ER70", name: "Copper-Coated Welding Wire", stock: 185, minThreshold: 100, unit: "spools", status: "OPTIMAL" },
  { sku: "HYD-ISO-46", name: "Synthetic Hydraulic Fluid ISO 46", stock: 45, minThreshold: 80, unit: "liters", status: "LOW_STOCK" },
  { sku: "PKG-FLM-90", name: "Industrial Stretch Wrap Roll", stock: 94, minThreshold: 30, unit: "rolls", status: "OPTIMAL" },
];

export const INITIAL_AGENT_LOGS = [
  {
    id: "AGT-108",
    agent: "AnomalyDiagnosticsAgent",
    target: "M-04",
    action: "Correlated high-frequency FFT vibration spike with thermal rise; classified as inner-race bearing wear.",
    confidence: 0.94,
    timestamp: new Date(Date.now() - 95000).toISOString(),
  },
  {
    id: "AGT-107",
    agent: "DispatchOrchestratorAgent",
    target: "M-04 → M-03",
    action: "Drafted load-redistribution proposal (25% throughput shift) pending human supervisor approval.",
    confidence: 0.89,
    timestamp: new Date(Date.now() - 75000).toISOString(),
  },
  {
    id: "AGT-106",
    agent: "InventoryForecastAgent",
    target: "CMP-BRG-7208",
    action: "Flagged spare bearing stock below safety threshold (6/12 pcs); prepared vendor requisition order.",
    confidence: 0.97,
    timestamp: new Date(Date.now() - 320000).toISOString(),
  },
];

export const INITIAL_APPROVALS = [
  {
    id: "APR-401",
    title: "Throttle M-04 Feed Rate by 35% & Reroute Batch #882",
    machineId: "M-04",
    requestedBy: "DispatchOrchestratorAgent",
    riskLevel: "CRITICAL",
    policyRule: "POL-THERMAL-SHUTDOWN-04",
    rationale: "Prevents catastrophic bearing seizure while maintaining 82% line dispatch SLA.",
    impact: "-18 units/hr on Line 03 | Saves est. 6h unplanned downtime",
    createdAt: new Date(Date.now() - 60000).toISOString(),
    status: "PENDING",
  },
  {
    id: "APR-402",
    title: "Engage Secondary Cooling Loop on Hydraulic Press B2",
    machineId: "M-02",
    requestedBy: "ThermalControlAgent",
    riskLevel: "WARNING",
    policyRule: "POL-HYD-TEMP-02",
    rationale: "Stabilizes fluid viscosity before reaching 85°C warning ceiling.",
    impact: "+2.1 kW auxiliary load",
    createdAt: new Date(Date.now() - 240000).toISOString(),
    status: "PENDING",
  },
];

export const INITIAL_AUDIT_TIMELINE = [
  {
    id: "AUD-701",
    actor: "Operator (Shift Lead)",
    type: "HUMAN_DECISION",
    summary: "Acknowledged thermal drift alert ALT-903 on M-02",
    timestamp: new Date(Date.now() - 410000).toISOString(),
  },
  {
    id: "AUD-700",
    actor: "PolicyGuardrailEngine",
    type: "POLICY_CHECK",
    summary: "Blocked autonomous speed override on M-04; escalated to Human Approval Queue (APR-401)",
    timestamp: new Date(Date.now() - 65000).toISOString(),
  },
  {
    id: "AUD-699",
    actor: "TelemetryIngestor",
    type: "SYSTEM_EVENT",
    summary: "Socket stream synchronized across M-01, M-02, M-03, M-04",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
  },
];
