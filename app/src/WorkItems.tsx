import { useEffect, useState } from 'react'
import './WorkItems.css'

type WorkItem = { id: string; title: string }
type WorkItemsState =
  | { status: 'loading' }
  | { status: 'ready'; items: WorkItem[] }
  | { status: 'error' }

export default function WorkItems() {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<WorkItemsState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch('/api/work-items', { signal: controller.signal })
        if (!response.ok) {
          throw new Error(`Work items request failed (${response.status})`)
        }
        const items: WorkItem[] = await response.json()
        if (!controller.signal.aborted) {
          setState({ status: 'ready', items })
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: 'error' })
        }
      }
    }

    void load()
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  return (
    <section className="work-items" aria-labelledby="work-items-heading">
      <h2 id="work-items-heading">Work items</h2>
      {state.status === 'loading' && <p role="status">Loading work items…</p>}
      {state.status === 'error' && (
        <>
          <p role="alert">Work items couldn’t be loaded.</p>
          <button type="button" onClick={retry}>Try again</button>
        </>
      )}
      {state.status === 'ready' && (
        state.items.length > 0 ? (
          <ul>{state.items.map((item) => <li key={item.id}>{item.title}</li>)}</ul>
        ) : <p>No work items.</p>
      )}
    </section>
  )
}
