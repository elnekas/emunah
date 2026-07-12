import React from 'react';

const statusConfig = {
  done: { cls: 'badge-done', symbol: '●', title: 'Complete' },
  inProgress: { cls: 'badge-progress', symbol: '◐', title: 'In progress' },
  needsReview: { cls: 'badge-review', symbol: '○', title: 'Needs review' },
  needsAttention: { cls: 'badge-attention', symbol: '▲', title: 'Needs attention' },
  special: { cls: 'badge-special', symbol: '◆', title: 'Special handling' },
  default: { cls: 'badge-default', symbol: '•', title: '' },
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
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium ${config.cls}`}
      title={config.title}
    >
      <span className="leading-none" aria-hidden="true">{config.symbol}</span>
      {label ? `${label}: ${value}` : value}
    </span>
  );
}