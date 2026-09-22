import { useEffect, useState } from 'react'

import api from '../api/axiosConfig'

const styles = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
    fontFamily: 'Arial, sans-serif',
  },
  filterRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  input: {
    padding: '10px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    width: '220px',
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
    boxShadow: '0 8px 20px rgba(15,23,42,0.08)',
    border: '1px solid #e5e7eb',
    padding: '18px',
  },
  title: {
    marginBottom: '10px',
    color: '#111827',
  },
  description: {
    color: '#4b5563',
    marginBottom: '12px',
    lineHeight: 1.6,
  },
  tagGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '12px',
  },
  tag: {
    background: '#dbeafe',
    color: '#1d4ed8',
    borderRadius: '999px',
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: 600,
  },
  meta: {
    color: '#4b5563',
    marginBottom: '16px',
    lineHeight: 1.6,
  },
  applyButton: {
    background: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  appliedButton: {
    background: '#22c55e',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'not-allowed',
    fontWeight: 600,
  },
  error: {
    background: '#fee2e2',
    color: '#991b1b',
    borderRadius: '8px',
    padding: '10px 12px',
    fontSize: '14px',
  },
}

export default function JobBrowse() {
  const [jobs, setJobs] = useState([])
  const [skillFilter, setSkillFilter] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [appliedJobs, setAppliedJobs] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchJobs = async (skill = '', location = '') => {
    try {
      const params = {}
      if (skill) params.skill = skill
      if (location) params.location = location

      const response = await api.get('/jobs', { params })
      setJobs(response.data)
    } catch (err) {
      console.error('Failed to fetch jobs:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs(skillFilter, locationFilter)
  }, [])

  const handleFilterChange = (nextSkill, nextLocation) => {
    setSkillFilter(nextSkill)
    setLocationFilter(nextLocation)
    fetchJobs(nextSkill, nextLocation)
  }

  const handleApply = async (jobId) => {
    setError('')

    try {
      await api.post('/applications', { job_id: jobId })
      setAppliedJobs((prev) => ({ ...prev, [jobId]: true }))
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to apply for this job.')
    }
  }

  if (loading) {
    return <div className="loading-state">Loading jobs...</div>
  }

  return (
    <div style={styles.page}>
      <div style={styles.filterRow}>
        <input
          type="text"
          value={skillFilter}
          onChange={(event) => handleFilterChange(event.target.value, locationFilter)}
          placeholder="Filter by skill"
          style={styles.input}
        />
        <input
          type="text"
          value={locationFilter}
          onChange={(event) => handleFilterChange(skillFilter, event.target.value)}
          placeholder="Filter by location"
          style={styles.input}
        />
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {jobs.length === 0 ? (
        <div className="empty-state">No jobs match your filters right now.</div>
      ) : (
      <div style={styles.grid}>
        {jobs.map((job) => (
          <div key={job.id} style={styles.card}>
            <h3 style={styles.title}>{job.title}</h3>
            <div style={styles.description}>{job.description?.slice(0, 200)}{job.description?.length > 200 ? '...' : ''}</div>

            <div style={styles.tagGroup}>
              {(job.required_skills || []).map((skill) => (
                <span key={`${job.id}-${skill}`} style={styles.tag}>
                  {skill}
                </span>
              ))}
            </div>

            <div style={styles.meta}>
              <div>Min experience: {job.min_experience}+ years</div>
              <div>Location: {job.location}</div>
              <div>Employment type: {job.employment_type}</div>
            </div>

            {appliedJobs[job.id] ? (
              <button type="button" style={styles.appliedButton} disabled>
                Applied
              </button>
            ) : (
              <button type="button" style={styles.applyButton} onClick={() => handleApply(job.id)}>
                Apply
              </button>
            )}
          </div>
        ))}
      </div>
      )}
    </div>
  )
}
