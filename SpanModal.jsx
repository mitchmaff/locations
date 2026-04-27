import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { PEOPLE, LOCATIONS, SPAN_COLORS, DEFAULT_COLOR_FOR_PEOPLE } from '../lib/supabase'

export function SpanModal({ span, defaultDate, onSave, onDelete, onClose }) {
  const isEdit = !!span

  const [title, setTitle] = useState(span?.title || '')
  const [startDate, setStartDate] = useState(
    span?.start_date || (defaultDate ? format(defaultDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'))
  )
  const [endDate, setEndDate] = useState(
    span?.end_date || (defaultDate ? format(defaultDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'))
  )
  const [location, setLocation] = useState(span?.location || LOCATIONS[0])
  const [customLocation, setCustomLocation] = useState('')
  const [people, setPeople] = useState(span?.people || [])
  const [color, setColor] = useState(span?.color || SPAN_COLORS[1].value)
  const [notes, setNotes] = useState(span?.notes || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Auto-suggest color when people change
  useEffect(() => {
    if (people.length > 0 && !isEdit) {
      setColor(DEFAULT_COLOR_FOR_PEOPLE(people))
    }
  }, [people, isEdit])

  const togglePerson = (person) => {
    setPeople(prev =>
      prev.includes(person) ? prev.filter(p => p !== person) : [...prev, person]
    )
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (people.length === 0) {
      setError('Select at least one person.')
      return
    }
    if (endDate < startDate) {
      setError('End date must be on or after start date.')
      return
    }

    const finalLocation = location === 'Other' ? customLocation || 'Other' : location

    setSaving(true)
    try {
      await onSave({
        title: title || null,
        start_date: startDate,
        end_date: endDate,
        location: finalLocation,
        people,
        color,
        notes: notes || null,
      })
      onClose()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this span?')) return
    await onDelete(span.id)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit span' : 'New span'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSave}>
          <div className="modal-body">

            <div className="field">
              <label>Label <span className="optional">(optional)</span></label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Beach week, Moving day"
              />
            </div>

            <div className="field-row">
              <div className="field">
                <label>Start</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>End</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label>Location</label>
              <select value={location} onChange={e => setLocation(e.target.value)}>
                {LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
              {location === 'Other' && (
                <input
                  type="text"
                  className="mt-2"
                  placeholder="Where?"
                  value={customLocation}
                  onChange={e => setCustomLocation(e.target.value)}
                />
              )}
            </div>

            <div className="field">
              <label>Who</label>
              <div className="people-grid">
                {PEOPLE.map(person => (
                  <button
                    key={person}
                    type="button"
                    className={`person-toggle ${people.includes(person) ? 'active' : ''}`}
                    onClick={() => togglePerson(person)}
                  >
                    {person}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Color</label>
              <div className="color-grid">
                {SPAN_COLORS.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    className={`color-swatch ${color === c.value ? 'active' : ''}`}
                    style={{ background: c.value }}
                    title={c.label}
                    onClick={() => setColor(c.value)}
                  />
                ))}
              </div>
            </div>

            <div className="field">
              <label>Notes <span className="optional">(optional)</span></label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={2}
                placeholder="Any details..."
              />
            </div>

            {error && <p className="error">{error}</p>}
          </div>

          <div className="modal-footer">
            {isEdit && (
              <button type="button" className="btn-delete" onClick={handleDelete}>
                Delete
              </button>
            )}
            <div className="modal-footer-right">
              <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-save" disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
