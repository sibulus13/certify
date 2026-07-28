// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { ExamScoreBadge } from './ExamScoreBadge'
import { recordAttempt } from '@/lib/history'

const base = {
  examId: 'practice-exam-1',
  examTitle: 'Practice Exam 1',
  correct: 40,
  total: 50,
  timeSeconds: 1200,
  completedAt: '2026-07-11T00:00:00Z',
  weakTopics: [],
}

describe('ExamScoreBadge', () => {
  beforeEach(() => localStorage.clear())

  it('renders nothing when the exam has never been completed', () => {
    const { container } = render(<ExamScoreBadge examId="practice-exam-1" />)
    expect(container.firstChild).toBeNull()
  })

  it('shows the top score across multiple attempts, without a count for a single attempt', async () => {
    recordAttempt({ ...base, pct: 62, sourceKey: 'practice-exam-1:a' })
    render(<ExamScoreBadge examId="practice-exam-1" />)
    await waitFor(() => expect(screen.getByText(/Best 62%/)).toBeTruthy())
    expect(screen.queryByText(/attempts/)).toBeNull()
  })

  it('shows the top score and attempt count when there are multiple attempts', async () => {
    recordAttempt({ ...base, pct: 62, sourceKey: 'practice-exam-1:a' })
    recordAttempt({ ...base, pct: 88, sourceKey: 'practice-exam-1:b' })
    recordAttempt({ ...base, pct: 74, sourceKey: 'practice-exam-1:c' })
    render(<ExamScoreBadge examId="practice-exam-1" />)
    await waitFor(() => expect(screen.getByText(/Best 88%/)).toBeTruthy())
    expect(screen.getByText(/3 attempts/)).toBeTruthy()
  })

  it('only counts attempts for the given exam', async () => {
    recordAttempt({ ...base, pct: 90, sourceKey: 'practice-exam-1:a' })
    recordAttempt({ ...base, examId: 'practice-exam-2', pct: 50, sourceKey: 'practice-exam-2:a' })
    render(<ExamScoreBadge examId="practice-exam-1" />)
    await waitFor(() => expect(screen.getByText(/Best 90%/)).toBeTruthy())
  })
})
