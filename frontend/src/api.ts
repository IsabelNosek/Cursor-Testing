export interface Signal {
  id: number;
  signal_type: string;
  title: string;
  description: string | null;
  source: string | null;
  source_url: string | null;
  strength: number;
  detected_at: string;
}

export interface AccountScore {
  id: number;
  propensity_score: number;
  rank: number | null;
  funding_score: number;
  news_score: number;
  job_change_score: number;
  web_intent_score: number;
  engagement_score: number;
  firmographic_score: number;
  reasoning: string | null;
  scored_at: string;
}

export interface Account {
  id: number;
  company_name: string;
  domain: string | null;
  industry: string | null;
  employee_count: number | null;
  annual_revenue: number | null;
  territory: string | null;
  owner_email: string | null;
  last_contacted: string | null;
  deal_stage: string | null;
  notes: string | null;
  latest_score: AccountScore | null;
  signals: Signal[];
}

export interface DashboardStats {
  total_accounts: number;
  hot_accounts: number;
  warm_accounts: number;
  cold_accounts: number;
  last_refresh: string | null;
  top_signals_today: string[];
}

export interface RefreshRun {
  id: number;
  started_at: string;
  completed_at: string | null;
  accounts_processed: number;
  signals_collected: number;
  status: string;
}

const API = "/api";

export async function fetchDashboard(ownerEmail?: string): Promise<DashboardStats> {
  const params = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : "";
  const res = await fetch(`${API}/dashboard${params}`);
  if (!res.ok) throw new Error("Failed to fetch dashboard");
  return res.json();
}

export async function fetchAccounts(ownerEmail?: string, minScore?: number): Promise<Account[]> {
  const q = new URLSearchParams();
  if (ownerEmail) q.set("owner_email", ownerEmail);
  if (minScore) q.set("min_score", String(minScore));
  const res = await fetch(`${API}/accounts?${q}`);
  if (!res.ok) throw new Error("Failed to fetch accounts");
  return res.json();
}

export async function fetchAccount(id: number): Promise<Account> {
  const res = await fetch(`${API}/accounts/${id}`);
  if (!res.ok) throw new Error("Failed to fetch account");
  return res.json();
}

export async function triggerRefresh(ownerEmail?: string): Promise<RefreshRun> {
  const params = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : "";
  const res = await fetch(`${API}/refresh${params}`, { method: "POST" });
  if (!res.ok) throw new Error("Refresh failed");
  return res.json();
}

export async function importAccounts(file: File, ownerEmail?: string): Promise<{ imported: number }> {
  const form = new FormData();
  form.append("file", file);
  const params = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : "";
  const res = await fetch(`${API}/accounts/import${params}`, { method: "POST", body: form });
  if (!res.ok) throw new Error("Import failed");
  return res.json();
}
