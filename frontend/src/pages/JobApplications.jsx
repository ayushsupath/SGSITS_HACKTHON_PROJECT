import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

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
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
    marginBottom: '10px',
  },
  title: {
    margin: 0,
    color: '#111827',
  },
  status: {
    background: '#e0f2fe',
    color: '#0f172a',
    padding: '5px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 700,
  },
  meta: {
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
  matchBox: {
    background: '#f8fafc',
    border: '1px solid #dbeafe',
    borderRadius: '10px',
    padding: '12px',
    marginBottom: '12px',
  },
  matchScore: {
    fontSize: '22px',
    fontWeight: 700,
    color: '#0f172a',
    marginBottom: '8px',
  },
  buttonRow: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    marginTop: '8px',
  },
  buttonPrimary: {
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  buttonSecondary: {
    background: '#e5e7eb',
    color: '#111827',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  buttonDanger: {
    background: '#ef4444',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    fontWeight: 600,
  },
}

export default function JobApplications() {
  const { job_id } = useParams()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchApplications = async () => {
    try {
      const response = await api.get(`/applications/job/${job_id}`)
      setApplications(response.data)
    } catch (error) {
      console.error('Failed to fetch applications:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [job_id])

  const handleAnalyze = async (applicationId) => {
    try {
      await api.post(`/applications/${applicationId}/analyze`)
      fetchApplications()
    } catch (error) {
      console.error('Failed to analyze application:', error)
    }
  }

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await api.patch(`/applications/${applicationId}/status`, { status: newStatus })
      fetchApplications()
    } catch (error) {
      console.error('Failed to update application status:', error)
    }
  }

  if (loading) {
    return <div className="loading-state">Loading applications...</div>
  }

  return (
    <div style={styles.container}>
      {applications.length === 0 ? (
        <div className="empty-state">No applications yet for this job.</div>
      ) : (
        applications.map((application) => {
          const candidate = application.candidate || {}

          return (
            <div key={application.id} style={styles.card}>
              <div style={styles.header}>
                <h3 style={styles.title}>{candidate.name || 'Candidate'}</h3>
                <span style={styles.status}>{application.status}</span>
              </div>

              <div style={styles.meta}>
                <div>Email: {candidate.contact_info || 'N/A'}</div>
                <div>Education: {candidate.education || 'N/A'}</div>
                <div>Experience: {candidate.experience || 'N/A'}</div>
              </div>

              <div style={styles.tagGroup}>
                {(candidate.skills || []).map((skill) => (
                  <span key={`${application.id}-${skill}`} style={styles.tag}>
                    {skill}
                  </span>
                ))}
              </div>

              {application.match_percentage != null && (
                <div style={styles.matchBox}>
                  <div style={styles.matchScore}>{application.match_percentage}% Match</div>
                  <div>
                    <strong>Matching skills:</strong>{' '}
                    {(application.matching_skills || []).join(', ') || 'None'}
                  </div>
                  <div>
                    <strong>Missing skills:</strong>{' '}
                    {(application.missing_skills || []).join(', ') || 'None'}
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <strong>Explanation:</strong> {application.match_explanation || 'No explanation available.'}
                  </div>
                </div>
              )}

              <div style={styles.buttonRow}>
                {application.match_percentage == null && (
                  <button type="button" style={styles.buttonPrimary} onClick={() => handleAnalyze(application.id)}>
                    Analyze Match
                  </button>
                )}

                <button
                  type="button"
                  style={styles.buttonSecondary}
                  onClick={() => handleStatusUpdate(application.id, 'shortlisted')}
                >
                  Shortlist
                </button>

                <button
                  type="button"
                  style={styles.buttonDanger}
                  onClick={() => handleStatusUpdate(application.id, 'rejected')}
                >
                  Reject
                </button>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
