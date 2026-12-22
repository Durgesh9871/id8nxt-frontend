import type { ClaimVerdict, OverallVerdict } from '@/types/verification';

export interface VerdictVisualMeta {
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  borderClass: string;
  softBgClass: string;
  accentBarClass: string;
  highlightClass: string;
  dotColor: string;
  textColor: string;
}

export const CLAIM_VERDICT_META: Record<ClaimVerdict, VerdictVisualMeta> = {
  SUPPORTED: {
    label: 'Supported',
    shortLabel: 'Supported',
    description: 'Directly backed by evidence in the reference document.',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    borderClass: 'border-emerald-200',
    softBgClass: 'bg-emerald-50/45',
    accentBarClass: 'bg-emerald-600',
    highlightClass:
      'bg-emerald-100/80 text-emerald-950 border-b-2 border-emerald-600 hover:bg-emerald-100',
    dotColor: '#15803D',
    textColor: 'text-emerald-700',
  },
  PARTIALLY_SUPPORTED: {
    label: 'Partially Supported',
    shortLabel: 'Partial',
    description: 'Some details align with the document, while others need nuance.',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    borderClass: 'border-amber-200',
    softBgClass: 'bg-amber-50/45',
    accentBarClass: 'bg-amber-500',
    highlightClass:
      'bg-amber-100/85 text-amber-950 border-b-2 border-amber-500 hover:bg-amber-100',
    dotColor: '#D97706',
    textColor: 'text-amber-700',
  },
  UNSUPPORTED: {
    label: 'Unsupported',
    shortLabel: 'Unsupported',
    description: 'No sufficient evidence in the document supports this claim.',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    borderClass: 'border-red-200',
    softBgClass: 'bg-red-50/40',
    accentBarClass: 'bg-red-500',
    highlightClass:
      'bg-red-100/75 text-red-950 border-b-2 border-red-500 hover:bg-red-100',
    dotColor: '#DC2626',
    textColor: 'text-red-700',
  },
  CONTRADICTED: {
    label: 'Contradicted',
    shortLabel: 'Contradicted',
    description: 'The reference document explicitly states something different.',
    badgeClass: 'bg-red-100 text-red-900 border-red-300',
    borderClass: 'border-red-300',
    softBgClass: 'bg-red-50/65',
    accentBarClass: 'bg-red-700',
    highlightClass:
      'bg-red-200/80 text-red-950 border-b-2 border-red-700 hover:bg-red-200',
    dotColor: '#B91C1C',
    textColor: 'text-red-800',
  },
  NOT_VERIFIABLE: {
    label: 'Not Verifiable',
    shortLabel: 'Unverifiable',
    description: 'Cannot be confirmed or refuted using the selected document.',
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200',
    borderClass: 'border-violet-200',
    softBgClass: 'bg-violet-50/45',
    accentBarClass: 'bg-violet-600',
    highlightClass:
      'bg-violet-100/80 text-violet-950 border-b-2 border-violet-500 hover:bg-violet-100',
    dotColor: '#6D28D9',
    textColor: 'text-violet-700',
  },
};

export const OVERALL_VERDICT_META: Record<OverallVerdict, VerdictVisualMeta> = {
  SUPPORTED: {
    ...CLAIM_VERDICT_META.SUPPORTED,
    label: 'Supported',
    description: 'All extracted claims are supported by the reference document.',
  },
  PARTIALLY_SUPPORTED: {
    ...CLAIM_VERDICT_META.PARTIALLY_SUPPORTED,
    label: 'Partially Supported',
    description: 'Some claims are supported, while others need qualification or review.',
  },
  NEEDS_REVIEW: {
    label: 'Needs Review',
    shortLabel: 'Needs Review',
    description: 'Contains unsupported, contradicted, or unverifiable claims.',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    borderClass: 'border-amber-200',
    softBgClass: 'bg-amber-50/55',
    accentBarClass: 'bg-amber-500',
    highlightClass: 'bg-amber-100 text-amber-950 border-b-2 border-amber-500',
    dotColor: '#D97706',
    textColor: 'text-amber-800',
  },
  NO_CLAIMS: {
    label: 'No Claims Found',
    shortLabel: 'No Claims',
    description: 'No verifiable factual claims were extracted from this answer.',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    borderClass: 'border-slate-200',
    softBgClass: 'bg-slate-50',
    accentBarClass: 'bg-slate-400',
    highlightClass: 'bg-slate-100 text-slate-800',
    dotColor: '#64748B',
    textColor: 'text-slate-600',
  },
};
