import { useEffect, useState } from 'react'

import api from '../api/axiosConfig'

const styles = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    fontFamily: 'Arial, sans-serif',
  },
  filterRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '10px',
  },
  input: {
    padding: '10px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    width: '260px',
    maxWidth: '100%',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '18px',
  },
  card: {
    background: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
    border: '1px solid #e5e7eb',
    padding: '18px',
  },
  name: {
    marginBottom: '10px',
    color: '#111827',
  },
  detail: {
    color: '#4b5563',
    lineHeight: 1.6,
    marginBottom: '12px',
  },
  tagGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  tag: {
    background: '#dcfce7',
    color: '#166534',
    borderRadius: '999px',
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: 600,
  },
}

export default function CandidateList() {
  const [candidates, setCandidates] = useState([])
  const [skillFilter, setSkillFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchCandidates = async (filterValue = '') => {
    try {
      const params = filterValue ? { skill: filterValue } : {}
      const response = await api.get('/candidates', { params })
      setCandidates(response.data)
    } catch (error) {
      console.error('Failed to fetch candidates:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCandidates(skillFilter)
  }, [])

  const handleFilterChange = (event) => {
    const value = event.target.value
    setSkillFilter(value)
    fetchCandidates(value)
  }

  if (loading) {
    return <div className="loading-state">Loading candidates...</div>
  }

  return (
    <div style={styles.page}>
      <div style={styles.filterRow}>
        <input
          type="text"
          value={skillFilter}
          onChange={handleFilterChange}
          placeholder="Filter by skill"
          style={styles.input}
        />
      </div>

      {candidates.length === 0 ? (
        <div className="empty-state">No candidates match this filter yet.</div>
      ) : (
      <div style={styles.grid}>
        {candidates.map((candidate) => (
          <div key={candidate.id} style={styles.card}>
            <h3 style={styles.name}>{candidate.name}</h3>

            <div style={styles.detail}>
              <div>Email: {candidate.contact_info || 'N/A'}</div>
              <div>Education: {candidate.education || 'N/A'}</div>
              <div>Experience: {candidate.experience || 'N/A'}</div>
            </div>

            <div style={styles.tagGroup}>
              {(candidate.skills || []).map((skill) => (
                <span key={`${candidate.id}-${skill}`} style={styles.tag}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  )
}
