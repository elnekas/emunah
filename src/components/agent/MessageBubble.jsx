import React from 'react';
import ReactMarkdown from 'react-markdown';
import FunctionDisplay from './FunctionDisplay';

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  return (
    <div className={isUser ? 'flex justify-end' : 'flex justify-start'}>
      <div className={`min-w-0 max-w-[95%] sm:max-w-[85%] [overflow-wrap:anywhere] rounded-lg px-4 py-3 ${
        isUser
          ? 'bg-primary text-primary-foreground'
          : 'bg-secondary text-secondary-foreground border border-border'
      }`}>
        {message.content && (
          isUser
            ? <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{message.content}</p>
            : <ReactMarkdown className="prose text-[13px] leading-relaxed max-w-none [&_p]:mb-2 [&_p:last-child]:mb-0 [&_pre]:overflow-x-auto [&_pre]:max-w-full [&_pre]:whitespace-pre-wrap [&_a]:underline">{message.content}</ReactMarkdown>
        )}
        {message.tool_calls?.map((tc, idx) => (
          <FunctionDisplay key={idx} toolCall={tc} />
        ))}
      </div>
    </div>
  );
}