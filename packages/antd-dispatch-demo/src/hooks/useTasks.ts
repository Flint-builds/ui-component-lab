import { useCallback, useEffect, useRef, useState } from 'react'
import { applyFilters, fetchTasks, type DispatchTask, type TaskFilters } from '../data/dispatch'

type Phase = 'loading' | 'ready' | 'error'

export interface TasksState {
  phase: Phase
  rows: DispatchTask[]
  error: Error | null
  lastUpdated: Date | null
  reload: () => void
  /** 下一次刷新强制失败，用于演示“请求失败 + 重试”路径 */
  failNext: () => void
  applyLocalUpdate: (id: string, patch: Partial<DispatchTask>) => void
}

/**
 * 任务数据装载：加载 / 失败 / 重试 / 手动刷新。
 * 已有数据时刷新失败不清空列表，只把错误暴露出来，避免用户丢失上下文。
 */
export function useTasks(filters: TaskFilters): TasksState {
  const [phase, setPhase] = useState<Phase>('loading')
  const [all, setAll] = useState<DispatchTask[]>([])
  const [error, setError] = useState<Error | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [nonce, setNonce] = useState(0)
  const failRef = useRef(false)
  const hasDataRef = useRef(false)

  useEffect(() => {
    let cancelled = false
    const shouldFail = failRef.current
    failRef.current = false
    setPhase((prev) => (prev === 'ready' ? prev : 'loading'))
    setError(null)

    fetchTasks({ delay: 700, fail: shouldFail })
      .then((rows) => {
        if (cancelled) return
        hasDataRef.current = true
        setAll(rows)
        setPhase('ready')
        setLastUpdated(new Date())
      })
      .catch((err: Error) => {
        if (cancelled) return
        setError(err)
        setPhase(hasDataRef.current ? 'ready' : 'error')
      })

    return () => {
      cancelled = true
    }
  }, [nonce])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  const failNext = useCallback(() => {
    failRef.current = true
    setNonce((n) => n + 1)
  }, [])

  const applyLocalUpdate = useCallback((id: string, patch: Partial<DispatchTask>) => {
    setAll((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }, [])

  return {
    phase,
    rows: applyFilters(all, filters),
    error,
    lastUpdated,
    reload,
    failNext,
    applyLocalUpdate,
  }
}
