import React from "react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="auth-shell" style={{ paddingTop: "52px" }}>
      <div className="auth-card">
        <div className="text-center mb-10">
          <Icon className="auth-icon" aria-hidden="true" />
          <h1 className="auth-title">{title}</h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        </div>
        <div className="auth-surface">
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm mt-6" style={{ color: "hsl(var(--ink-muted))" }}>{footer}</p>
        )}
      </div>
    </div>
  );
}