import React from 'react';

function getStatusStyle(value) {
  const done = ['approved', 'published', 'verified', 'SUPPORTED', 'accepted', 'PRIMARY_SOURCE'];
  const inProgress = ['drafting', 'in_progress', 'imported', 'in_production', 'brief_ready', 'prose_draft', 'source_draft', 'SECONDARY_SUPPORT', 'moved'];
  const needsReview = ['ready_for_review', 'ready_for_publish', 'editorial_review', 'review_needed', 'EDITORIAL_REVIEW'];
  const needsAttention = ['THIN', 'DEVELOP_OR_REROUTE', 'unresolved'];
  const special = ['OVERLOADED', 'ALREADY_COVERED_ALTERNATE_WORDING', 'merged', 'alternate'];

  if (done.includes(value)) return 'bg-emerald-100 text-emerald-800';
  if (inProgress.includes(value)) return 'bg-blue-100 text-blue-800';
  if (needsReview.includes(value)) return 'bg-amber-100 text-amber-800';
  if (needsAttention.includes(value)) return 'bg-red-100 text-red-800';
  if (special.includes(value)) return 'bg-purple-100 text-purple-800';
  return 'bg-stone-100 text-stone-600';
}

export default function StatusBadge({ value, label }) {
  if (!value) return null;
  const style = getStatusStyle(value);
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${style}`}>
      {label ? `${label}: ${value}` : value}
    </span>
  );
}