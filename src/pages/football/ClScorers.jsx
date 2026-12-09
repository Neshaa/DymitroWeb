import { useState, useEffect, useRef } from 'react'
import { Loader2, AlertCircle, PlusCircle, Trash2, X, CheckCircle, ArrowUp, ArrowDown } from 'lucide-react'
import { countryToFlag } from '../../utils/flags'
import styles from './ClScorers.module.css'

const BASE = 'https://dymitroapi.onrender.com/Football'
const CURRENT_YEAR = 2026
const OLDEST_YEAR = 1956
const YEARS = Array.from({ length: CURRENT_YEAR - OLDEST_YEAR + 1 }, (_, i) => CURRENT_YEAR - i)
const MIN_ROWS = 5

function emptyRow() {
  return { playerQuery: '', playerId: null, country: '', club: '', year: CURRENT_YEAR, goals: '' }
}

const TOP_FIXED_COUNT = 18
const FULL_LIST_COLUMNS = 4

// Splits rows into FULL_LIST_COLUMNS groups of TOP_FIXED_COUNT each; the last
// group takes everything left over, so it is the only one that ever scrolls.
function splitIntoColumns(rows) {
  const groups = []
  for (let i = 0; i < FULL_LIST_COLUMNS; i++) {
    const start = i * TOP_FIXED_COUNT
    groups.push(i === FULL_LIST_COLUMNS - 1 ? rows.slice(start) : rows.slice(start, start + TOP_FIXED_COUNT))
  }
  return groups
}

function columnLabel(i) {
  return i === FULL_LIST_COLUMNS - 1
    ? `${i * TOP_FIXED_COUNT + 1}+`
    : `${i * TOP_FIXED_COUNT + 1}–${(i + 1) * TOP_FIXED_COUNT}`
}

function ScorerMiniTable({ rows }) {
  if (rows.length === 0) return <div className={styles.columnEmpty}>—</div>
  return (
    <table className={styles.miniTable}>
      <thead>
        <tr>
          <th></th>
          <th></th>
          <th>Player</th>
          <th>Nationality</th>
          <th>Goals</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.player?.id ?? row.position}>
            <td className={styles.posCell}>{row.position}</td>
            <td className={styles.moveCell}>
              {row.positionMove > 0 ? (
                <span className={styles.moveBadgeUp}><ArrowUp size={10} />{row.positionMove}</span>
              ) : row.positionMove < 0 ? (
                <span className={styles.moveBadgeDown}><ArrowDown size={10} />{Math.abs(row.positionMove)}</span>
              ) : null}
            </td>
            <td className={styles.playerCell}>
              <span className={styles.flag}>{countryToFlag(row.player?.country)}</span>
              {row.player?.firstName} {row.player?.lastName}
            </td>
            <td className={styles.clubCell}>{row.player?.country || '—'}</td>
            <td className={styles.goalsCell}>{row.totalGoals}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function NationalityMiniTable({ rows }) {
  if (rows.length === 0) return <div className={styles.columnEmpty}>—</div>
  return (
    <table className={styles.miniTable}>
      <thead>
        <tr>
          <th></th>
          <th></th>
          <th>Nationality</th>
          <th>Goals</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.country}>
            <td className={styles.posCell}>{row.position}</td>
            <td className={styles.moveCell}>
              {row.positionMove > 0 ? (
                <span className={styles.moveBadgeUp}><ArrowUp size={10} />{row.positionMove}</span>
              ) : row.positionMove < 0 ? (
                <span className={styles.moveBadgeDown}><ArrowDown size={10} />{Math.abs(row.positionMove)}</span>
              ) : null}
            </td>
            <td className={styles.playerCell}>
              <span className={styles.flag}>{countryToFlag(row.country)}</span>
              {row.country}
            </td>
            <td className={styles.goalsCell}>{row.totalGoals}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ClubMiniTable({ rows }) {
  if (rows.length === 0) return <div className={styles.columnEmpty}>—</div>
  return (
    <table className={styles.miniTable}>
      <thead>
        <tr>
          <th></th>
          <th></th>
          <th>Club</th>
          <th>Goals</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.club}>
            <td className={styles.posCell}>{row.position}</td>
            <td className={styles.moveCell}>
              {row.positionMove > 0 ? (
                <span className={styles.moveBadgeUp}><ArrowUp size={10} />{row.positionMove}</span>
              ) : row.positionMove < 0 ? (
                <span className={styles.moveBadgeDown}><ArrowDown size={10} />{Math.abs(row.positionMove)}</span>
              ) : null}
            </td>
            <td className={styles.playerCell}>{row.club}</td>
            <td className={styles.goalsCell}>{row.totalGoals}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ScorersAndClubsPanel({ year }) {
  const [scorers, setScorers] = useState([])
  const [scorersLoading, setScorersLoading] = useState(false)
  const [scorersError, setScorersError] = useState(null)

  const [clubs, setClubs] = useState([])
  const [clubsLoading, setClubsLoading] = useState(false)
  const [clubsError, setClubsError] = useState(null)

  const [nationalities, setNationalities] = useState([])
  const [nationalitiesLoading, setNationalitiesLoading] = useState(false)
  const [nationalitiesError, setNationalitiesError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setScorersLoading(true)
    setScorersError(null)
    const url = year === 'all' ? `${BASE}/ClScorers` : `${BASE}/ClScorers?year=${year}`
    fetch(url)
      .then(r => { if (!r.ok) throw new Error(`Error ${r.status}`); return r.json() })
      .then(data => { if (!cancelled) setScorers(Array.isArray(data) ? data : []) })
      .catch(e => { if (!cancelled) setScorersError(e.message) })
      .finally(() => { if (!cancelled) setScorersLoading(false) })
    return () => { cancelled = true }
  }, [year])

  useEffect(() => {
    let cancelled = false
    setClubsLoading(true)
    setClubsError(null)
    const url = year === 'all' ? `${BASE}/ClScorers/byclub` : `${BASE}/ClScorers/byclub?year=${year}`
    fetch(url)
      .then(r => { if (!r.ok) throw new Error(`Error ${r.status}`); return r.json() })
      .then(data => { if (!cancelled) setClubs(Array.isArray(data) ? data : []) })
      .catch(e => { if (!cancelled) setClubsError(e.message) })
      .finally(() => { if (!cancelled) setClubsLoading(false) })
    return () => { cancelled = true }
  }, [year])

  useEffect(() => {
    let cancelled = false
    setNationalitiesLoading(true)
    setNationalitiesError(null)
    const url = year === 'all' ? `${BASE}/ClScorers/bynationality` : `${BASE}/ClScorers/bynationality?year=${year}`
    fetch(url)
      .then(r => { if (!r.ok) throw new Error(`Error ${r.status}`); return r.json() })
      .then(data => { if (!cancelled) setNationalities(Array.isArray(data) ? data : []) })
      .catch(e => { if (!cancelled) setNationalitiesError(e.message) })
      .finally(() => { if (!cancelled) setNationalitiesLoading(false) })
    return () => { cancelled = true }
  }, [year])

  const topScorers = scorers.slice(0, TOP_FIXED_COUNT)
  const restScorers = scorers.slice(TOP_FIXED_COUNT)

  return (
    <div className={styles.fourCol}>
      <div className={styles.col}>
        <div className={styles.colLabel}>Top {TOP_FIXED_COUNT}</div>
        {scorersLoading ? (
          <div className={styles.tableState}><Loader2 size={20} className={styles.spin} /><span>Loading...</span></div>
        ) : scorersError ? (
          <div className={`${styles.tableState} ${styles.tableStateError}`}><AlertCircle size={18} /><span>{scorersError}</span></div>
        ) : scorers.length === 0 ? (
          <div className={styles.tableState}><span>No scorers recorded yet</span></div>
        ) : (
          <ScorerMiniTable rows={topScorers} />
        )}
      </div>

      <div className={`${styles.col} ${styles.scrollCol}`}>
        <div className={styles.colLabel}>From {TOP_FIXED_COUNT + 1}th</div>
        {!scorersLoading && !scorersError && scorers.length > 0 && (
          <div className={styles.scrollArea}>
            <ScorerMiniTable rows={restScorers} />
          </div>
        )}
      </div>

      <div className={`${styles.col} ${styles.scrollCol}`}>
        <div className={styles.colLabel}>Clubs</div>
        {clubsLoading ? (
          <div className={styles.tableState}><Loader2 size={20} className={styles.spin} /><span>Loading...</span></div>
        ) : clubsError ? (
          <div className={`${styles.tableState} ${styles.tableStateError}`}><AlertCircle size={18} /><span>{clubsError}</span></div>
        ) : clubs.length === 0 ? (
          <div className={styles.tableState}><span>No club data recorded yet</span></div>
        ) : (
          <div className={styles.scrollArea}>
            <ClubMiniTable rows={clubs} />
          </div>
        )}
      </div>

      <div className={`${styles.col} ${styles.scrollCol}`}>
        <div className={styles.colLabel}>Nationalities</div>
        {nationalitiesLoading ? (
          <div className={styles.tableState}><Loader2 size={20} className={styles.spin} /><span>Loading...</span></div>
        ) : nationalitiesError ? (
          <div className={`${styles.tableState} ${styles.tableStateError}`}><AlertCircle size={18} /><span>{nationalitiesError}</span></div>
        ) : nationalities.length === 0 ? (
          <div className={styles.tableState}><span>No nationality data recorded yet</span></div>
        ) : (
          <div className={styles.scrollArea}>
            <NationalityMiniTable rows={nationalities} />
          </div>
        )}
      </div>
    </div>
  )
}

const VIEW_MODE_CONFIG = {
  players: { endpoint: 'ClScorers', emptyMessage: 'No scorers recorded yet', MiniTable: ScorerMiniTable },
  clubs: { endpoint: 'ClScorers/byclub', emptyMessage: 'No club data recorded yet', MiniTable: ClubMiniTable },
  nationalities: { endpoint: 'ClScorers/bynationality', emptyMessage: 'No nationality data recorded yet', MiniTable: NationalityMiniTable },
}

function FullListPanel({ year, viewMode }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const { endpoint, emptyMessage, MiniTable } = VIEW_MODE_CONFIG[viewMode]

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    const url = year === 'all' ? `${BASE}/${endpoint}` : `${BASE}/${endpoint}?year=${year}`
    fetch(url)
      .then(r => { if (!r.ok) throw new Error(`Error ${r.status}`); return r.json() })
      .then(data => { if (!cancelled) setRows(Array.isArray(data) ? data : []) })
      .catch(e => { if (!cancelled) setError(e.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [year, endpoint])

  if (loading) {
    return <div className={styles.tableState}><Loader2 size={20} className={styles.spin} /><span>Loading...</span></div>
  }
  if (error) {
    return <div className={`${styles.tableState} ${styles.tableStateError}`}><AlertCircle size={18} /><span>{error}</span></div>
  }
  if (rows.length === 0) {
    return <div className={styles.tableState}><span>{emptyMessage}</span></div>
  }

  const groups = splitIntoColumns(rows)

  return (
    <div className={styles.fourColEqual}>
      {groups.map((group, i) => {
        const isLast = i === groups.length - 1
        return (
          <div key={i} className={isLast ? `${styles.col} ${styles.scrollCol}` : styles.col}>
            <div className={styles.colLabel}>{columnLabel(i)}</div>
            {isLast ? (
              <div className={styles.scrollArea}>
                <MiniTable rows={group} />
              </div>
            ) : (
              <MiniTable rows={group} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function PlayerCellAutocomplete({ row, onChange }) {
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const debounceRef = useRef(null)
  const wrapperRef = useRef(null)

  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleInput = (e) => {
    const q = e.target.value
    onChange({ ...row, playerQuery: q, playerId: null })
    clearTimeout(debounceRef.current)
    if (!q.trim()) { setSuggestions([]); setOpen(false); return }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`${BASE}/Players/suggestions?search=${encodeURIComponent(q)}`)
        const data = await res.json()
        setSuggestions(Array.isArray(data) ? data : [])
        setOpen(true)
      } catch { setSuggestions([]) }
    }, 300)
  }

  const handlePick = (p) => {
    onChange({
      ...row,
      playerQuery: `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim(),
      playerId: p.id,
      country: p.country || '',
    })
    setSuggestions([])
    setOpen(false)
  }

  return (
    <div ref={wrapperRef} className={styles.playerCellInput}>
      <input
        value={row.playerQuery}
        onChange={handleInput}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        placeholder="Player name"
        autoComplete="off"
      />
      {open && suggestions.length > 0 && (
        <ul className={styles.suggestions}>
          {suggestions.map(p => (
            <li key={p.id} onMouseDown={() => handlePick(p)}>
              {p.firstName} {p.lastName} {p.country ? `(${p.country})` : ''}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function BulkInsertModal({ onClose, onSaved }) {
  const [rows, setRows] = useState(Array.from({ length: MIN_ROWS }, emptyRow))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const updateRow = (index, next) => {
    setRows(prev => prev.map((r, i) => (i === index ? next : r)))
  }

  const addRow = () => setRows(prev => [...prev, { ...emptyRow(), year: prev[0]?.year ?? CURRENT_YEAR }])
  const removeRow = (index) => setRows(prev => prev.length > 1 ? prev.filter((_, i) => i !== index) : prev)

  // Changing the first row's year applies it to every row, since entries are
  // usually all for the same season — later rows can still be overridden individually.
  const handleYearChange = (index, year) => {
    setRows(prev => index === 0
      ? prev.map(r => ({ ...r, year }))
      : prev.map((r, i) => (i === index ? { ...r, year } : r)))
  }

  // Nationality is required for a brand-new player (there is no other place to
  // capture it yet); an existing player already has one on file, edited in
  // Administration, so the disabled field here doesn't need to be filled again.
  const isRowComplete = (r) => r.playerQuery.trim() && r.club.trim() && r.goals !== '' && (r.playerId || r.country.trim())

  const totalGoalsEntered = rows.reduce((sum, r) => sum + (Number(r.goals) || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const touchedIncomplete = rows.some(r => r.playerQuery.trim() && !isRowComplete(r))

    const entries = rows
      .filter(isRowComplete)
      .map(r => {
        const parts = r.playerQuery.trim().split(/\s+/)
        const firstName = parts[0]
        const lastName = parts.slice(1).join(' ') || parts[0]
        return {
          playerId: r.playerId,
          firstName,
          lastName,
          country: r.country || null,
          club: r.club.trim(),
          year: Number(r.year),
          goals: Number(r.goals),
        }
      })

    if (entries.length === 0) {
      setError('Enter at least one complete row (player, nationality, club and goals).')
      return
    }

    if (touchedIncomplete) {
      setError('Some rows are missing nationality, club or goals — fill them in or clear the player name to skip that row.')
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`${BASE}/ClScorers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entries),
      })
      if (!res.ok) {
        let msg = `Error ${res.status}`
        try { const b = await res.json(); if (b?.title) msg = b.title; else if (b?.message) msg = b.message } catch {}
        throw new Error(msg)
      }
      onSaved(entries.length)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3>Add Champions League Scorers</h3>
          <div className={styles.modalHeaderRight}>
            <span className={styles.goalsCounter}>{totalGoalsEntered} goal{totalGoalsEntered === 1 ? '' : 's'} entered</span>
            <button className={styles.closeBtn} onClick={onClose}><X size={18} /></button>
          </div>
        </div>
        {error && <div className={styles.formError}><AlertCircle size={14} /> {error}</div>}
        <form onSubmit={handleSubmit} className={styles.modalForm} id="cl-bulk-form">
          <div className={styles.rowsHeader}>
            <span>Year</span>
            <span>Player</span>
            <span>Nationality *</span>
            <span>Club *</span>
            <span>Goals *</span>
            <span></span>
          </div>
          {rows.map((row, i) => (
            <div key={i} className={styles.entryRow}>
              <select value={row.year} onChange={e => handleYearChange(i, e.target.value)}>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <PlayerCellAutocomplete row={row} onChange={next => updateRow(i, next)} />
              <input
                value={row.country}
                onChange={e => updateRow(i, { ...row, country: e.target.value })}
                placeholder="e.g. France"
                disabled={!!row.playerId}
                title={row.playerId ? 'Existing player — edit nationality in Administration' : 'New player — required'}
                className={row.playerQuery.trim() && !row.playerId && !row.country.trim() ? styles.inputRequired : undefined}
              />
              <input
                value={row.club}
                onChange={e => updateRow(i, { ...row, club: e.target.value })}
                placeholder="e.g. Real Madrid"
                className={row.playerQuery.trim() && !row.club.trim() ? styles.inputRequired : undefined}
              />
              <input
                type="number"
                min="0"
                value={row.goals}
                onChange={e => updateRow(i, { ...row, goals: e.target.value })}
                placeholder="0"
                className={row.playerQuery.trim() && row.goals === '' ? styles.inputRequired : undefined}
              />
              <button type="button" className={styles.removeRowBtn} onClick={() => removeRow(i)} title="Remove row">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          <button type="button" className={styles.addRowBtn} onClick={addRow}>
            <PlusCircle size={14} /> Add row
          </button>
        </form>
        <div className={styles.formActions}>
          <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button type="submit" form="cl-bulk-form" className={styles.submitBtn} disabled={saving}>
            {saving ? <Loader2 size={15} className={styles.spin} /> : <PlusCircle size={15} />}
            {saving ? 'Saving...' : 'Save entries'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ClScorers() {
  const [year, setYear] = useState('all')
  const [viewMode, setViewMode] = useState('overview')
  const [showAddModal, setShowAddModal] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [success, setSuccess] = useState(null)

  const handleSaved = (count) => {
    setRefreshKey(k => k + 1)
    setSuccess(`${count} scorer ${count === 1 ? 'entry' : 'entries'} saved successfully!`)
    setTimeout(() => setSuccess(null), 4000)
  }

  return (
    <div className={styles.tab}>
      {success && <div className={styles.formSuccess} style={{ borderRadius: 10, border: '1px solid rgba(56,161,105,0.2)' }}><CheckCircle size={16} /> {success}</div>}

      <div className={styles.controlsBar}>
        <div className={styles.controlGroup}>
          <label>Season</label>
          <select className={styles.yearSelect} value={year} onChange={e => setYear(e.target.value)}>
            <option value="all">All-time</option>
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className={styles.controlGroup}>
          <label>View</label>
          <select className={styles.yearSelect} value={viewMode} onChange={e => setViewMode(e.target.value)}>
            <option value="overview">Overview</option>
            <option value="players">Players</option>
            <option value="clubs">Clubs</option>
            <option value="nationalities">Nationalities</option>
          </select>
        </div>
        <button type="button" className={styles.addResultBtn} onClick={() => setShowAddModal(true)}>
          <PlusCircle size={15} /> Add Scorers
        </button>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelBody}>
          {viewMode === 'overview' ? (
            <ScorersAndClubsPanel key={`cl-overview-${refreshKey}`} year={year} />
          ) : (
            <FullListPanel key={`cl-${viewMode}-${refreshKey}`} year={year} viewMode={viewMode} />
          )}
        </div>
      </div>

      {showAddModal && (
        <BulkInsertModal onClose={() => setShowAddModal(false)} onSaved={handleSaved} />
      )}
    </div>
  )
}
