import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const PEOPLE = ['Mitch', 'Elaina', 'Kids', 'Bernard']

export const LOCATIONS = [
  'Watertown',
  'Boxford',
  'Concord',
  'Clayton',
  'Boston',
  'Seacoast NH',
  'Vermont',
  'NYC',
  'Other',
]

// Palette: warm, editorial, not your average calendar
export const SPAN_COLORS = [
  { label: 'Terracotta',  value: '#C1440E' },
  { label: 'Indigo',      value: '#3D4F7C' },
  { label: 'Sage',        value: '#5A7A5E' },
  { label: 'Ochre',       value: '#C89B3C' },
  { label: 'Dusty Rose',  value: '#B56576' },
  { label: 'Slate',       value: '#5C7A8A' },
  { label: 'Moss',        value: '#6B7C4A' },
  { label: 'Rust',        value: '#8B4A2F' },
  { label: 'Plum',        value: '#6E4B6E' },
  { label: 'Teal',        value: '#2E7D7A' },
]

export const DEFAULT_COLOR_FOR_PEOPLE = (people) => {
  const set = new Set(people)
  if (set.has('Mitch') && set.has('Elaina') && set.has('Kids') && set.has('Bernard')) return SPAN_COLORS[0].value
  if (set.has('Mitch') && set.has('Elaina') && set.has('Kids')) return SPAN_COLORS[2].value
  if (set.has('Mitch') && set.has('Elaina')) return SPAN_COLORS[1].value
  if (set.has('Mitch')) return SPAN_COLORS[5].value
  if (set.has('Elaina')) return SPAN_COLORS[4].value
  if (set.has('Kids')) return SPAN_COLORS[6].value
  if (set.has('Bernard')) return SPAN_COLORS[3].value
  return SPAN_COLORS[9].value
}

// Summer 2025: May 1 – Aug 31
export const SUMMER_START = new Date(2025, 4, 1)  // May 1
export const SUMMER_END   = new Date(2025, 7, 31) // Aug 31
