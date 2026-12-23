import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { PolicyItem } from '../types';

interface PoliciesViewProps {
  policies: PolicyItem[];
}

export function PoliciesView({ policies }: PoliciesViewProps) {
  const [openId, setOpenId] = useState<string>(policies[0]?.id ?? '');

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold tracking-tight text-zinc-900">
          Booking &amp; Event Policies
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          Transparent guidelines covering slot confirmation, advance payments, rescheduling,
          refunds, and on-site safety requirements so your event day runs smoothly.
        </p>
      </div>

      <div className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
        {policies.map((policy, idx) => {
          const isOpen = openId === policy.id;
          return (
            <div key={policy.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? '' : policy.id)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition hover:bg-stone-50/70 cursor-pointer"
              >
                <div>
                  <div className="text-xs font-medium text-zinc-500">
                    0{idx + 1}. Policy Guide
                  </div>
                  <h3 className="mt-0.5 font-display text-lg font-semibold text-zinc-900">
                    {policy.title}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600">{policy.summary}</p>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-zinc-800' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-6 pb-6 pt-1">
                  <ul className="space-y-2.5 text-sm leading-relaxed text-zinc-700 list-disc pl-5">
                    {policy.details.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
