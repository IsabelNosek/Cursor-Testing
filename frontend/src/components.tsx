import type { Account, DashboardStats } from "./api";

const SIGNAL_ICONS: Record<string, string> = {
  funding: "💰",
  news: "📰",
  job_change: "👔",
  web_intent: "🔍",
  engagement: "🤝",
  expansion: "📈",
  tech_stack: "⚙️",
};

export function scoreColor(score: number): string {
  if (score >= 70) return "var(--hot)";
  if (score >= 40) return "var(--warm)";
  return "var(--cold)";
}

export function scoreLabel(score: number): string {
  if (score >= 70) return "Hot";
  if (score >= 40) return "Warm";
  return "Cold";
}

export function formatRevenue(n: number | null): string {
  if (!n) return "—";
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(0)}M`;
  return `$${(n / 1_000).toFixed(0)}K`;
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function signalIcon(type: string): string {
  return SIGNAL_ICONS[type] || "📌";
}

export function signalTypeLabel(type: string): string {
  return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export const styles = {
  layout: {
    display: "grid",
    gridTemplateColumns: "260px 1fr",
    minHeight: "100vh",
  } as React.CSSProperties,

  sidebar: {
    background: "var(--bg-card)",
    borderRight: "1px solid var(--border)",
    padding: "24px 20px",
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
  },

  logo: {
    fontSize: "20px",
    fontWeight: 700,
    marginBottom: "24px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  navItem: (active: boolean) =>
    ({
      padding: "10px 14px",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: active ? 600 : 400,
      background: active ? "var(--accent-glow)" : "transparent",
      color: active ? "var(--accent)" : "var(--text-muted)",
      border: "none",
      textAlign: "left" as const,
      width: "100%",
      transition: "all 0.15s",
    }) as React.CSSProperties,

  main: {
    padding: "32px 40px",
    overflow: "auto",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "32px",
  },

  title: {
    fontSize: "28px",
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },

  subtitle: {
    color: "var(--text-muted)",
    fontSize: "14px",
    marginTop: "4px",
  },

  btn: (variant: "primary" | "secondary" = "primary") =>
    ({
      padding: "10px 20px",
      borderRadius: "8px",
      border: variant === "secondary" ? "1px solid var(--border)" : "none",
      background: variant === "primary" ? "var(--accent)" : "transparent",
      color: variant === "primary" ? "#fff" : "var(--text)",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
      transition: "opacity 0.15s",
    }) as React.CSSProperties,

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "16px",
    marginBottom: "32px",
  },

  statCard: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    padding: "20px",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse" as const,
  },

  th: {
    textAlign: "left" as const,
    padding: "12px 16px",
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--text-muted)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
    borderBottom: "1px solid var(--border)",
  },

  td: {
    padding: "14px 16px",
    fontSize: "14px",
    borderBottom: "1px solid var(--border)",
  },

  scoreBadge: (score: number) =>
    ({
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      padding: "4px 10px",
      borderRadius: "20px",
      fontSize: "13px",
      fontWeight: 600,
      background: `${scoreColor(score)}18`,
      color: scoreColor(score),
    }) as React.CSSProperties,

  card: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    overflow: "hidden",
  },
};

export function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string;
  color?: string;
}) {
  return (
    <div style={styles.statCard}>
      <div style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "8px" }}>
        {label}
      </div>
      <div
        className="mono"
        style={{ fontSize: "32px", fontWeight: 700, color: color || "var(--text)" }}
      >
        {value}
      </div>
    </div>
  );
}

export function ScoreBreakdown({ account }: { account: Account }) {
  const s = account.latest_score;
  if (!s) return null;

  const bars = [
    { label: "Funding", value: s.funding_score, color: "var(--funding)" },
    { label: "Job Changes", value: s.job_change_score, color: "var(--jobs)" },
    { label: "Web Intent", value: s.web_intent_score, color: "var(--intent)" },
    { label: "News", value: s.news_score, color: "var(--news)" },
    { label: "Engagement", value: s.engagement_score, color: "var(--engagement)" },
    { label: "Firmographic", value: s.firmographic_score, color: "var(--accent)" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {bars.map((b) => (
        <div key={b.label}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
              marginBottom: "4px",
            }}
          >
            <span style={{ color: "var(--text-muted)" }}>{b.label}</span>
            <span className="mono">{Math.round(b.value)}</span>
          </div>
          <div
            style={{
              height: "6px",
              background: "var(--bg-elevated)",
              borderRadius: "3px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${Math.min(b.value, 100)}%`,
                background: b.color,
                borderRadius: "3px",
                transition: "width 0.4s ease",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SignalFeed({ signals }: { signals: Account["signals"] }) {
  if (!signals.length) {
    return (
      <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>No signals detected yet.</p>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {signals.map((sig) => (
        <div
          key={sig.id}
          style={{
            padding: "14px",
            background: "var(--bg-elevated)",
            borderRadius: "8px",
            borderLeft: `3px solid ${scoreColor(sig.strength * 100)}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <span>{signalIcon(sig.signal_type)}</span>
            <span style={{ fontSize: "13px", fontWeight: 600 }}>{sig.title}</span>
            <span
              className="mono"
              style={{
                marginLeft: "auto",
                fontSize: "11px",
                color: "var(--text-muted)",
              }}
            >
              {Math.round(sig.strength * 100)}%
            </span>
          </div>
          {sig.description && (
            <p style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.5 }}>
              {sig.description}
            </p>
          )}
          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: "8px",
              fontSize: "11px",
              color: "var(--text-muted)",
            }}
          >
            <span>{signalTypeLabel(sig.signal_type)}</span>
            <span>·</span>
            <span>{sig.source}</span>
            <span>·</span>
            <span>{formatDate(sig.detected_at)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardView({ stats }: { stats: DashboardStats }) {
  return (
    <div style={styles.statsGrid}>
      <StatCard label="Total Accounts" value={stats.total_accounts} />
      <StatCard label="Hot (70+)" value={stats.hot_accounts} color="var(--hot)" />
      <StatCard label="Warm (40-69)" value={stats.warm_accounts} color="var(--warm)" />
      <StatCard label="Cold (<40)" value={stats.cold_accounts} color="var(--cold)" />
    </div>
  );
}
