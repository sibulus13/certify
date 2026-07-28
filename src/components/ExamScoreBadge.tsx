'use client'

import { useEffect, useState } from 'react'
import { getHistoryForExam } from '@/lib/history'

const PASS_PCT = 70

type Best = { pct: number; attempts: number }

/**
 * Shows the user's top score (and attempt count) for a completed exam, read from
 * the device-local attempt history. Renders nothing until mounted and nothing if
 * the exam has never been completed — so the server shell has no score to leak and
 * there's no hydration mismatch (localStorage is client-only).
 */
export function ExamScoreBadge({ examId }: { examId: string }) {
  const [best, setBest] = useState<Best | null>(null)

  useEffect(() => {
    const records = getHistoryForExam(examId)
    if (records.length === 0) return
    setBest({
      pct: Math.max(...records.map((r) => r.pct)),
      attempts: records.length,
    })
  }, [examId])

  if (!best) return null

  const passed = best.pct >= PASS_PCT
  return (
    <span
      className={[
        'mt-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        passed
          ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20'
          : 'bg-rose-500/10 text-rose-400 ring-rose-500/20',
      ].join(' ')}
    >
      Best {best.pct}%
      {best.attempts > 1 && (
        <span className="text-slate-500">· {best.attempts} attempts</span>
      )}
    </span>
  )
}
