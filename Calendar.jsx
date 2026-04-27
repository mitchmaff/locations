import { useMemo, useState } from 'react'
import {
  startOfWeek, endOfWeek, eachWeekOfInterval,
  eachDayOfInterval, format, isWithinInterval,
  parseISO, isSameDay, startOfDay
} from 'date-fns'
import { SUMMER_START, SUMMER_END } from '../lib/supabase'

// Returns all weeks covering May 1 – Aug 31, starting Monday
function getSummerWeeks() {
  const start = startOfWeek(SUMMER_START, { weekStartsOn: 1 })
  const end = endOfWeek(SUMMER_END, { weekStartsOn: 1 })
  return eachWeekOfInterval({ start, end }, { weekStartsOn: 1 })
}

// For a given week, compute which spans are active and lay them out as rows
// so overlapping spans for different people stack rather than collide
function layoutSpansForWeek(weekStart, spans) {
  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const active = spans.filter(span => {
    const s = parseISO(span.start_date)
    const e = parseISO(span.end_date)
    return s <= weekEnd && e >= weekStart
  })

  // Assign each span to a row. Greedy: find first row with no conflict.
  const rows = []
  for (const span of active) {
    const s = parseISO(span.start_date)
    const e = parseISO(span.end_date)

    // Clamp to this week
    const clampStart = s < weekStart ? weekStart : s
    const clampEnd   = e > weekEnd   ? weekEnd   : e

    const startCol = weekDays.findIndex(d => isSameDay(d, clampStart))
    const endCol   = weekDays.findIndex(d => isSameDay(d, clampEnd))

    let placed = false
    for (const row of rows) {
      // Check if this row has any span overlapping [startCol, endCol]
      const conflict = row.some(r => !(r.endCol < startCol || r.startCol > endCol))
      if (!conflict) {
        row.push({ span, startCol, endCol, clampStart, clampEnd })
        placed = true
        break
      }
    }
    if (!placed) {
      rows.push([{ span, startCol, endCol, clampStart, clampEnd }])
    }
  }

  return rows
}

function SpanBar({ item, onClick }) {
  const { span, startCol, endCol } = item
  const colSpan = endCol - startCol + 1
  const label = [span.title, span.location, span.people?.join(', ')].filter(Boolean)

  return (
    <div
      className="span-bar"
      style={{
        gridColumn: `${startCol + 1} / span ${colSpan}`,
        background: span.color,
      }}
      onClick={(e) => { e.stopPropagation(); onClick(span) }}
      title={`${span.people?.join(', ')} — ${span.location}${span.notes ? '\n' + span.notes : ''}`}
    >
      <span className="span-bar-text">
        {span.people?.join(' · ')}
        {span.location ? ` — ${span.location}` : ''}
        {span.title ? ` · ${span.title}` : ''}
      </span>
    </div>
  )
}

export function Calendar({ spans, onDayClick, onSpanClick }) {
  const weeks = useMemo(() => getSummerWeeks(), [])
  const today = startOfDay(new Date())

  const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const MONTHS = ['May', 'June', 'July', 'August']

  // Group weeks by month for section headers
  let currentMonth = null

  return (
    <div className="calendar">
      <div className="calendar-header-row">
        <div className="week-label-spacer" />
        {DAY_LABELS.map(d => (
          <div key={d} className="day-label">{d}</div>
        ))}
      </div>

      {weeks.map((weekStart) => {
        const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
        const days = eachDayOfInterval({ start: weekStart, end: weekEnd })
        const rows = layoutSpansForWeek(weekStart, spans)

        // Month separator: show when the Monday of this week is in a new month,
        // or when the week contains the 1st of a new month
        const monthsInWeek = [...new Set(days.map(d => d.getMonth()))]
        const showMonthHeader = monthsInWeek.some(m => m !== currentMonth && [4,5,6,7].includes(m))
        if (showMonthHeader) {
          // Use the first summer-month in this week
          const newMonth = monthsInWeek.find(m => m !== currentMonth && [4,5,6,7].includes(m))
          currentMonth = newMonth
        }

        const monthName = showMonthHeader
          ? ['January','February','March','April','May','June','July','August'][currentMonth]
          : null

        const weekKey = format(weekStart, 'yyyy-MM-dd')

        return (
          <div key={weekKey}>
            {showMonthHeader && (
              <div className="month-header">{monthName}</div>
            )}
            <div className="week-row">
              <div className="week-label">
                {format(weekStart, 'MMM d')}
              </div>
              <div className="week-grid">
                {/* Day cells - clickable to add */}
                <div className="day-cells">
                  {days.map(day => {
                    const isToday = isSameDay(day, today)
                    const inSummer = day >= SUMMER_START && day <= SUMMER_END
                    return (
                      <div
                        key={day.toISOString()}
                        className={`day-cell ${isToday ? 'today' : ''} ${!inSummer ? 'out-of-range' : ''}`}
                        onClick={() => inSummer && onDayClick(day)}
                      >
                        <span className="day-num">{format(day, 'd')}</span>
                      </div>
                    )
                  })}
                </div>

                {/* Span bars stacked in rows */}
                <div className="spans-layer">
                  {rows.map((row, rowIdx) => (
                    <div key={rowIdx} className="span-row">
                      {row.map(item => (
                        <SpanBar
                          key={item.span.id}
                          item={item}
                          onClick={onSpanClick}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
