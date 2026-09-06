import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ChevronDown, ChevronRight, CheckCircle2, XCircle, Loader2, Clock } from 'lucide-react';

function StatusIcon({ status }) {
  if (['completed', 'success'].includes(status)) return <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />;
  if (['failed', 'error'].includes(status)) return <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />;
  if (['pending', 'running', 'in_progress'].includes(status)) return <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin shrink-0" />;
  return <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />;
}

function formatName(name) {
  if (!name) return 'Tool Call';
  return name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function isFailed(toolCall) {
  if (['failed', 'error'].includes(toolCall.status)) return true;
  let parsed = toolCall.results;
  if (typeof parsed === 'string') {
    try { parsed = JSON.parse(parsed); } catch { return /error|failed/i.test(parsed); }
  }
  if (parsed && typeof parsed === 'object' && (parsed.success === false || !!parsed.error)) return true;
  if (typeof parsed === 'string' && /error|failed/i.test(parsed)) return true;
  return false;
}

export default function FunctionDisplay({ toolCall }) {
  const [expanded, setExpanded] = useState(false);
  const failed = isFailed(toolCall);
  const proj = toolCall.display_projection || {};
  const hideDetails = proj.hide_details && proj.details_redacted;

  let parsedArgs = toolCall.arguments_string;
  try { parsedArgs = JSON.parse(toolCall.arguments_string); } catch { /* keep raw */ }

  let parsedResults = toolCall.results;
  if (typeof parsedResults === 'string') {
    try { parsedResults = JSON.parse(parsedResults); } catch { /* keep raw */ }
  }

  const statusKey = ['pending', 'running', 'in_progress'].includes(toolCall.status)
    ? 'active'
    : failed ? 'error' : 'success';
  const label = proj[`${statusKey}_label`] || proj.label || formatName(toolCall.name);

  return (
    <div className="mt-2 text-xs border rounded-md border-border bg-secondary/30">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full px-3 py-2 hover:bg-secondary/50 transition-colors"
      >
        {hideDetails ? <StatusIcon status={failed ? 'error' : toolCall.status} /> : (expanded ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0" />)}
        <span className="font-medium text-foreground">{label}</span>
        {!hideDetails && <StatusIcon status={failed ? 'error' : toolCall.status} />}
      </button>
      {!hideDetails && expanded && (
        <div className="px-3 pb-3 space-y-2">
          {parsedArgs && (
            <div>
              <div className="font-semibold text-muted-foreground mb-1">Parameters:</div>
              <pre className="bg-background rounded p-2 overflow-x-auto text-[11px] leading-relaxed">
                {typeof parsedArgs === 'string' ? parsedArgs : JSON.stringify(parsedArgs, null, 2)}
              </pre>
            </div>
          )}
          {parsedResults !== undefined && parsedResults !== null && (
            <div>
              <div className="font-semibold text-muted-foreground mb-1">Result:</div>
              <pre className={`bg-background rounded p-2 overflow-x-auto text-[11px] leading-relaxed ${failed ? 'border border-red-200' : ''}`}>
                {typeof parsedResults === 'string' ? parsedResults : JSON.stringify(parsedResults, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}