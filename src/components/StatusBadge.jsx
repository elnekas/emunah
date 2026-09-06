import React from 'react';

const statusConfig = {
  done: { cls: 'badge-ready', symbol: '●', title: 'Complete' },
  inProgress: { cls: 'border border-accent/30 bg-accent/10 text-accent', symbol: '◐', title: 'In progress' },
  needsReview: { cls: 'badge-draft', symbol: '○', title: 'Needs review' },
  needsAttention: { cls: 'border border-destructive/30 bg-destructive/10 text-destructive', symbol: '▲', title: 'Needs attention' },
  special: { cls: 'border border-border bg-secondary text-secondary-foreground', symbol: '◆', title: 'Special handling' },
  default: { cls: 'border border-border bg-muted text-muted-foreground', symbol: '•', title: '' },
};

function getStatusCategory(value) {
  const done = ['approved', 'published', 'verified', 'SUPPORTED', 'accepted', 'PRIMARY_SOURCE'];
  const inProgress = ['drafting', 'in_progress', 'imported', 'in_production', 'brief_ready', 'prose_draft', 'source_draft', 'SECONDARY_SUPPORT', 'moved'];
  const needsReview = ['ready_for_review', 'ready_for_publish', 'editorial_review', 'review_needed', 'EDITORIAL_REVIEW'];
  const needsAttention = ['THIN', 'DEVELOP_OR_REROUTE', 'unresolved'];
  const special = ['OVERLOADED', 'ALREADY_COVERED_ALTERNATE_WORDING', 'merged', 'alternate'];

  if (done.includes(value)) return 'done';
  if (inProgress.includes(value)) return 'inProgress';
  if (needsReview.includes(value)) return 'needsReview';
  if (needsAttention.includes(value)) return 'needsAttention';
  if (special.includes(value)) return 'special';
  return 'default';
}

export default function StatusBadge({ value, label }) {
  if (!value) return null;
  const config = statusConfig[getStatusCategory(value)];
  return (
    <span
      className={`inline-flex max-w-full items-start [overflow-wrap:anywhere] gap-1 px-2 py-0.5 rounded-sm text-xs font-medium ${config.cls}`}
      title={config.title}
    >
      <span className="leading-none" aria-hidden="true">{config.symbol}</span>
      <span className="min-w-0">{label ? `${label}: ${String(value).replaceAll('_', ' ')}` : String(value).replaceAll('_', ' ')}</span>
    </span>
  );
}