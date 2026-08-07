import { useCallback, useEffect, useRef, useState } from "react";
import {
  type Account,
  type DashboardStats,
  fetchAccount,
  fetchAccounts,
  fetchDashboard,
  importAccounts,
  triggerRefresh,
} from "./api";
import {
  DashboardView,
  ScoreBreakdown,
  SignalFeed,
  formatDate,
  formatRevenue,
  scoreColor,
  scoreLabel,
  styles,
} from "./components";

const OWNER_EMAIL = "rep@company.com";

type View = "priorities" | "accounts" | "import";

export default function App() {
  const [view, setView] = useState<View>("priorities");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selected, setSelected] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | "hot" | "warm">("all");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [d, a] = await Promise.all([
        fetchDashboard(OWNER_EMAIL),
        fetchAccounts(OWNER_EMAIL),
      ]);
      setStats(d);
      setAccounts(a);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await triggerRefresh(OWNER_EMAIL);
      await load();
      if (selected) {
        const updated = await fetchAccount(selected.id);
        setSelected(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSelect = async (account: Account) => {
    const full = await fetchAccount(account.id);
    setSelected(full);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await importAccounts(file, OWNER_EMAIL);
      alert(`Imported ${result.imported} accounts`);
      await handleRefresh();
      setView("priorities");
    } catch {
      alert("Import failed — ensure CSV has a company_name column");
    }
  };

  const filtered = accounts.filter((a) => {
    const s = a.latest_score?.propensity_score ?? 0;
    if (filter === "hot") return s >= 70;
    if (filter === "warm") return s >= 40 && s < 70;
    return true;
  });

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <span style={{ fontSize: "24px" }}>⚡</span>
          AccountPulse
        </div>
        <button style={styles.navItem(view === "priorities")} onClick={() => setView("priorities")}>
          Today's Priorities
        </button>
        <button style={styles.navItem(view === "accounts")} onClick={() => setView("accounts")}>
          All Accounts
        </button>
        <button style={styles.navItem(view === "import")} onClick={() => setView("import")}>
          Import Book
        </button>

        <div style={{ marginTop: "auto", paddingTop: "24px" }}>
          <div
            style={{
              fontSize: "12px",
              color: "var(--text-muted)",
              padding: "12px",
              background: "var(--bg-elevated)",
              borderRadius: "8px",
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: "4px" }}>Nightly Refresh</div>
            <div>Runs daily at 2:00 AM UTC</div>
            {stats?.last_refresh && (
              <div style={{ marginTop: "6px" }}>
                Last: {formatDate(stats.last_refresh)}
              </div>
            )}
          </div>
        </div>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>
              {view === "priorities"
                ? "Today's Priorities"
                : view === "accounts"
                  ? "Account Book"
                  : "Import Book of Business"}
            </h1>
            <p style={styles.subtitle}>
              {view === "import"
                ? "Upload a CSV with your accounts to start prioritizing"
                : "Ranked by buying propensity — updated nightly with live signals"}
            </p>
          </div>
          {view !== "import" && (
            <button
              style={{
                ...styles.btn("primary"),
                opacity: refreshing ? 0.6 : 1,
              }}
              disabled={refreshing}
              onClick={handleRefresh}
            >
              {refreshing ? "Refreshing signals…" : "Run Signal Refresh"}
            </button>
          )}
        </header>

        {loading ? (
          <div style={{ textAlign: "center", padding: "80px", color: "var(--text-muted)" }}>
            Loading your book of business…
          </div>
        ) : view === "import" ? (
          <ImportView fileRef={fileRef} onImport={handleImport} />
        ) : (
          <>
            {stats && <DashboardView stats={stats} />}

            {stats && stats.top_signals_today.length > 0 && view === "priorities" && (
              <div style={{ ...styles.card, padding: "20px", marginBottom: "24px" }}>
                <h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px" }}>
                  Latest Signals Across Your Book
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {stats.top_signals_today.map((s, i) => (
                    <div
                      key={i}
                      style={{
                        fontSize: "13px",
                        color: "var(--text-muted)",
                        padding: "8px 12px",
                        background: "var(--bg-elevated)",
                        borderRadius: "6px",
                      }}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
              {(["all", "hot", "warm"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    ...styles.btn(filter === f ? "primary" : "secondary"),
                    padding: "6px 14px",
                    fontSize: "13px",
                  }}
                >
                  {f === "all" ? "All" : f === "hot" ? "🔥 Hot" : "☀️ Warm"}
                </button>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 400px" : "1fr", gap: "24px" }}>
              <div style={styles.card}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Rank</th>
                      <th style={styles.th}>Account</th>
                      <th style={styles.th}>Industry</th>
                      <th style={styles.th}>Revenue</th>
                      <th style={styles.th}>Stage</th>
                      <th style={styles.th}>Score</th>
                      <th style={styles.th}>Top Signal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((acc, idx) => {
                      const score = acc.latest_score?.propensity_score ?? 0;
                      const isSelected = selected?.id === acc.id;
                      return (
                        <tr
                          key={acc.id}
                          onClick={() => handleSelect(acc)}
                          style={{
                            cursor: "pointer",
                            background: isSelected ? "var(--accent-glow)" : "transparent",
                          }}
                        >
                          <td style={styles.td}>
                            <span className="mono" style={{ fontWeight: 600 }}>
                              #{acc.latest_score?.rank ?? idx + 1}
                            </span>
                          </td>
                          <td style={styles.td}>
                            <div style={{ fontWeight: 600 }}>{acc.company_name}</div>
                            <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                              {acc.domain}
                            </div>
                          </td>
                          <td style={{ ...styles.td, color: "var(--text-muted)" }}>
                            {acc.industry || "—"}
                          </td>
                          <td style={{ ...styles.td, color: "var(--text-muted)" }} className="mono">
                            {formatRevenue(acc.annual_revenue)}
                          </td>
                          <td style={styles.td}>
                            {acc.deal_stage ? (
                              <span
                                style={{
                                  fontSize: "12px",
                                  padding: "2px 8px",
                                  borderRadius: "4px",
                                  background: "var(--bg-elevated)",
                                }}
                              >
                                {acc.deal_stage}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td style={styles.td}>
                            <span style={styles.scoreBadge(score)}>
                              {Math.round(score)}
                              <span style={{ fontSize: "11px", opacity: 0.8 }}>
                                {scoreLabel(score)}
                              </span>
                            </span>
                          </td>
                          <td style={{ ...styles.td, fontSize: "12px", color: "var(--text-muted)" }}>
                            {acc.latest_score?.reasoning
                              ? acc.latest_score.reasoning.split(";")[0].replace("Top signals: ", "")
                              : "No signals"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {filtered.length === 0 && (
                  <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
                    No accounts match this filter. Run a signal refresh to score your book.
                  </div>
                )}
              </div>

              {selected && (
                <div style={{ ...styles.card, padding: "24px", alignSelf: "start", position: "sticky", top: "32px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                    <div>
                      <h2 style={{ fontSize: "18px", fontWeight: 700 }}>{selected.company_name}</h2>
                      <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>{selected.domain}</p>
                    </div>
                    <button
                      onClick={() => setSelected(null)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--text-muted)",
                        cursor: "pointer",
                        fontSize: "18px",
                      }}
                    >
                      ✕
                    </button>
                  </div>

                  {selected.latest_score && (
                    <div style={{ textAlign: "center", marginBottom: "24px" }}>
                      <div
                        className="mono"
                        style={{
                          fontSize: "48px",
                          fontWeight: 700,
                          color: scoreColor(selected.latest_score.propensity_score),
                        }}
                      >
                        {Math.round(selected.latest_score.propensity_score)}
                      </div>
                      <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                        Propensity to Buy · Rank #{selected.latest_score.rank}
                      </div>
                      {selected.latest_score.reasoning && (
                        <p
                          style={{
                            fontSize: "12px",
                            color: "var(--text-muted)",
                            marginTop: "8px",
                            lineHeight: 1.5,
                          }}
                        >
                          {selected.latest_score.reasoning}
                        </p>
                      )}
                    </div>
                  )}

                  <h3 style={{ fontSize: "13px", fontWeight: 600, marginBottom: "12px" }}>
                    Score Breakdown
                  </h3>
                  <ScoreBreakdown account={selected} />

                  <h3
                    style={{
                      fontSize: "13px",
                      fontWeight: 600,
                      marginTop: "24px",
                      marginBottom: "12px",
                    }}
                  >
                    Buying Signals
                  </h3>
                  <SignalFeed signals={selected.signals} />
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function ImportView({
  fileRef,
  onImport,
}: {
  fileRef: React.RefObject<HTMLInputElement | null>;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div style={{ ...styles.card, padding: "48px", textAlign: "center", maxWidth: "600px" }}>
      <div style={{ fontSize: "48px", marginBottom: "16px" }}>📂</div>
      <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "8px" }}>
        Import Your Book of Business
      </h2>
      <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "24px", lineHeight: 1.6 }}>
        Upload a CSV with your accounts. Required column: <code className="mono">company_name</code>.
        Optional: domain, industry, employee_count, annual_revenue, territory, deal_stage, last_contacted.
      </p>
      <input ref={fileRef} type="file" accept=".csv" onChange={onImport} style={{ display: "none" }} />
      <button style={styles.btn("primary")} onClick={() => fileRef.current?.click()}>
        Choose CSV File
      </button>

      <div
        style={{
          marginTop: "32px",
          textAlign: "left",
          padding: "16px",
          background: "var(--bg-elevated)",
          borderRadius: "8px",
          fontSize: "12px",
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: "8px" }}>Example CSV</div>
        <pre className="mono" style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>
{`company_name,domain,industry,employee_count,annual_revenue,deal_stage
Acme Corp,acme.com,Software,500,25000000,proposal
Beta Inc,beta.io,Healthcare,1200,80000000,discovery`}
        </pre>
      </div>
    </div>
  );
}
