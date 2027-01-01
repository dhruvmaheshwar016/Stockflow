import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function BrandMark() {
  return (
    <Link className="brand" to="/" aria-label="StockFlow home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M5 10.5 16 4l11 6.5v11L16 28 5 21.5v-11Z" />
          <path d="m5.5 10.7 10.5 6.1 10.5-6.1M16 17v10.3M10.5 7.3l11 6.4" />
        </svg>
      </span>
      <span>stockflow</span>
    </Link>
  );
}

export function AuthLayout({
  children,
  eyebrow,
  title,
  description,
}: {
  children: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <main className="auth-shell">
      <section className="story-panel">
        <div className="story-grain" aria-hidden="true" />
        <BrandMark />
        <div className="story-content">
          <span className="story-eyebrow">INVENTORY, IN FLOW</span>
          <h1>Make room for<br />what's next.</h1>
          <p>
            The calm, clear way to keep your stock moving and your business
            growing.
          </p>
          <div className="inventory-visual" aria-label="Inventory overview illustration">
            <div className="visual-topline">
              <span className="visual-label">INVENTORY OVERVIEW</span>
              <span className="visual-period">This month <b>⌄</b></span>
            </div>
            <div className="visual-metric">
              <span>Stock health</span>
              <strong>94.8<span>%</span></strong>
              <em>↑ 8.2% <small>vs last month</small></em>
            </div>
            <div className="chart" aria-hidden="true">
              <div className="chart-grid"><i /><i /><i /></div>
              <svg viewBox="0 0 460 116" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#9ce4b8" stopOpacity=".25" />
                    <stop offset="100%" stopColor="#9ce4b8" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 92 C26 87 30 57 64 64 S107 96 140 70 183 65 214 50 257 76 286 57 327 54 355 34 399 56 430 22 448 22 460 11 V116 H0Z" fill="url(#area)" />
                <path d="M0 92 C26 87 30 57 64 64 S107 96 140 70 183 65 214 50 257 76 286 57 327 54 355 34 399 56 430 22 448 22 460 11" fill="none" stroke="#a4e9bb" strokeWidth="2.5" />
                <circle cx="430" cy="22" r="4" fill="#a4e9bb" stroke="#153c32" strokeWidth="3" />
              </svg>
              <div className="chart-months"><span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span><span>JUN</span></div>
            </div>
            <div className="visual-footer"><span><i /> HEALTHY STOCK</span><span>Updated just now</span></div>
          </div>
        </div>
        <div className="story-footer"><span>BUILT FOR BUSINESS IN MOTION</span><span>© 2025 StockFlow</span></div>
      </section>
      <section className="form-panel">
        <div className="form-mobile-brand"><BrandMark /></div>
        <div className="form-wrap">
          <div className="form-heading">
            <span className="eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          {children}
        </div>
        <div className="form-legal">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</div>
      </section>
    </main>
  );
}

export function InlineNotice({
  kind = "error",
  children,
}: {
  kind?: "error" | "success" | "info";
  children: ReactNode;
}) {
  return <div className={`notice notice-${kind}`} role={kind === "error" ? "alert" : "status"}>{children}</div>;
}

export function Field({
  label,
  id,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  suffix,
  disabled,
}: {
  label: string;
  id: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  suffix?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <div className={`field ${error ? "field-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          disabled={disabled}
        />
        {suffix}
      </div>
      {error && <span className="field-message" id={`${id}-error`}>{error}</span>}
    </div>
  );
}

export function PrimaryButton({
  children,
  loading,
}: {
  children: ReactNode;
  loading: boolean;
}) {
  return (
    <button className="button-primary" type="submit" disabled={loading}>
      {loading ? <><span className="spinner" /> Please wait…</> : <>{children}<span aria-hidden="true">↗</span></>}
    </button>
  );
}
