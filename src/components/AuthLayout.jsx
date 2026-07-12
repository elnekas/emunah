import React from "react";
import TerraFrame from "@/components/TerraFrame";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="emunah-shell flex items-center justify-center px-4">
      <TerraFrame />
      <div className="relative z-[1] w-full max-w-sm">
        <div className="text-center mb-10">
          <Icon className="w-6 h-6 mx-auto mb-4 text-muted-foreground" aria-hidden="true" />
          <h1 className="font-display text-3xl font-light text-foreground tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground mt-2">{subtitle}</p>}
        </div>
        <div className="emunah-surface p-8">
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm text-muted-foreground mt-6">{footer}</p>
        )}
      </div>
    </div>
  );
}