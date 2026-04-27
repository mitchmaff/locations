import { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import { useSpans } from './hooks/useSpans'
import { Calendar } from './components/Calendar'
import { SpanModal } from './components/SpanModal'
import { Legend } from './components/Legend'
import { Login } from './components/Login'

export default function App() {
  const { session, loading: authLoading, signOut } = useAuth()
  const { spans, loading: spansLoading, createSpan, updateSpan, deleteSpan } = useSpans()

  const [modal, setModal] = useState(null)
  // modal: null | { mode: 'create', defaultDate } | { mode: 'edit', span }

  if (authLoading) return <div className="loading">Loading…</div>
  if (!session) return <Login />

  const handleDayClick = (day) => {
    setModal({ mode: 'create', defaultDate: day })
  }

  const handleSpanClick = (span) => {
    setModal({ mode: 'edit', span })
  }

  const handleSave = async (data) => {
    if (modal.mode === 'edit') {
      await updateSpan(modal.span.id, data)
    } else {
      await createSpan(data)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-left">
          <h1>Summer <em>2025</em></h1>
          <span className="app-header-sub">May – August</span>
        </div>
        <div className="app-header-right">
          <button className="btn-add" onClick={() => setModal({ mode: 'create', defaultDate: null })}>
            + Add span
          </button>
          <button className="btn-signout" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <div className="app-body">
        <aside className="sidebar">
          <Legend spans={spans} />
        </aside>

        <main className="main-content">
          {spansLoading ? (
            <div className="loading">Loading calendar…</div>
          ) : (
            <Calendar
              spans={spans}
              onDayClick={handleDayClick}
              onSpanClick={handleSpanClick}
            />
          )}
        </main>
      </div>

      {modal && (
        <SpanModal
          span={modal.mode === 'edit' ? modal.span : null}
          defaultDate={modal.defaultDate}
          onSave={handleSave}
          onDelete={deleteSpan}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}
