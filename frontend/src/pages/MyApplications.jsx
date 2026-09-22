import { useEffect, useState } from 'react'

import api from '../api/axiosConfig'

const styles = {
  container: {
    display: 'grid',
    gap: '16px',
    fontFamily: 'Arial, sans-serif',
  },
  card: {
    background: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
    border: '1px solid #e5e7eb',
    padding: '18px',
  },
  title: {
    marginBottom: '10px',
    color: '#111827',
  },
  meta: {
    color: '#4b5563',
    lineHeight: 1.6,
    marginBottom: '12px',
  },
  badge: {
    display: 'inline-block',
    borderRadius: '999px',
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: 700,
  },
  tagGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    margin: '10px 0',
  },
  tag: {
    background: '#dbeafe',
    color: '#1d4ed8',
    borderRadius: '999px',
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: 600,
  },
  combo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    flexWrap: 'wrap',
    marginBottom: '8px',
  },
  matchBox: {
    background: '#f8fafc',
    border: '1px solid #dbeafe',
    borderRadius: '10px',
    padding: '12px',
    marginTop: '10px',
  },
  matchScore: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#0f172a',
    marginBottom: '8px',
  },
}

const statusStyles = {
  applied: { background: '#e5e7eb', color: '#111827' },
  shortlisted: { background: '#dcfce7', color: '#166534' },
  rejected: { background: '#fee2e2', color: '#991b1b' },
}

export default function MyApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get('/applications/my')
        setApplications(response.data)
      } catch (error) {
        console.error('Failed to fetch applications:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])

  if (loading) {
    return <div className="loading-state">Loading applications...</div>
  }

  return (
    <div style={styles.container}>
      {applications.length === 0 ? (
        <div className="empty-state">No applications yet.</div>
      ) : (
        applications.map((application) => {
          const job = application.job || {}
          const status = application.status || 'applied'

          return (
            <div key={application.id} style={styles.card}>
              <div style={styles.combo}>
                <h3 style={styles.title}>{job.title || 'Job'}</h3>
                <span style={{ ...styles.badge, ...statusStyles[status] }}>{status}</span>
              </div>

              <div style={styles.meta}>
                <div>Location: {job.location || 'N/A'}</div>
                <div>Employment type: {job.employment_type || 'N/A'}</div>
              </div>

              {application.match_percentage != null && (
                <div style={styles.matchBox}>
                  <div style={styles.matchScore}>{application.match_percentage}% Match</div>
                  <div>
                    <strong>Matching skills:</strong> {(application.matching_skills || []).join(', ') || 'None'}
                  </div>
                  <div>
                    <strong>Missing skills:</strong> {(application.missing_skills || []).join(', ') || 'None'}
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <strong>Explanation:</strong> {application.match_explanation || 'No explanation available.'}
                  </div>
                </div>
              )}

              {(application.matching_skills || application.missing_skills) && (
                <div style={styles.tagGroup}>
                  {(application.matching_skills || []).map((skill) => (
                    <span key={`match-${application.id}-${skill}`} style={styles.tag}>
                      {skill}
                    </span>
                  ))}
                  {(application.missing_skills || []).map((skill) => (
                    <span key={`missing-${application.id}-${skill}`} style={{ ...styles.tag, background: '#fee2e2', color: '#991b1b' }}>
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}
