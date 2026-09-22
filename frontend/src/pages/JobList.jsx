import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import api from '../api/axiosConfig'
import { useAuth } from '../context/AuthContext'

const styles = {
  container: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '18px',
    fontFamily: 'Arial, sans-serif',
  },
  card: {
    background: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
    padding: '18px',
    border: '1px solid #e5e7eb',
  },
  title: {
    marginBottom: '10px',
    color: '#111827',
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
    marginBottom: '14px',
  },
  tag: {
    background: '#dbeafe',
    color: '#1d4ed8',
    borderRadius: '999px',
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: 600,
  },
  actions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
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
  empty: {
    background: '#ffffff',
    padding: '18px',
    borderRadius: '10px',
    color: '#4b5563',
    textAlign: 'center',
  },
}

export default function JobList() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchJobs = async () => {
    try {
      const response = await api.get('/jobs')
      setJobs(response.data)
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  const handleCloseJob = async (jobId) => {
    try {
      await api.patch(`/jobs/${jobId}`, { status: 'closed' })
      fetchJobs()
    } catch (error) {
      console.error('Failed to close job:', error)
    }
  }

  const jobsToRender = jobs.filter((job) => user && job.recruiter_id === user.user_id)

  if (loading) {
    return <div className="loading-state">Loading jobs...</div>
  }

  return (
    <div style={styles.container}>
      {jobsToRender.length === 0 ? (
        <div style={styles.empty}>No jobs posted yet.</div>
      ) : (
        jobsToRender.map((job) => (
          <div key={job.id} style={styles.card}>
            <h3 style={styles.title}>{job.title}</h3>

            <div style={styles.meta}>
              <div>{job.location}</div>
              <div>{job.employment_type}</div>
              <div>Status: {job.status}</div>
              <div>Min experience: {job.min_experience}+ years</div>
            </div>

            <div style={styles.tagGroup}>
              {(job.required_skills || []).map((skill) => (
                <span key={`${job.id}-${skill}`} style={styles.tag}>
                  {skill}
                </span>
              ))}
            </div>

            <div style={styles.actions}>
              <button
                type="button"
                style={styles.buttonPrimary}
                onClick={() => navigate(`/recruiter/dashboard/jobs/${job.id}/applications`)}
              >
                View Applications
              </button>

              {job.status === 'open' && (
                <button type="button" style={styles.buttonSecondary} onClick={() => handleCloseJob(job.id)}>
                  Close Job
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
