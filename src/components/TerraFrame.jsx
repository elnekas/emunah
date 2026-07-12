import React from 'react';

export default function TerraFrame({ rules = true, grain = true }) {
  return (
    <>
      {grain && <div className="terra-grain-overlay" aria-hidden="true" />}
      {rules && (
        <div className="terra-rules" aria-hidden="true">
          <div className="terra-rules-inner">
            <div className="terra-rule-v left-8 md:left-16" />
            <div className="terra-rule-v left-1/4 hidden md:block" style={{ background: 'hsl(var(--accent) / 0.05)' }} />
            <div className="terra-rule-v left-1/2" />
            <div className="terra-rule-v left-3/4 hidden md:block" style={{ background: 'hsl(var(--accent) / 0.05)' }} />
            <div className="terra-rule-v right-8 md:right-16" />
          </div>
        </div>
      )}
      <div className="terra-frame" aria-hidden="true" />
    </>
  );
}