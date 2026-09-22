import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import api from '../api/axiosConfig'

const styles = {
  card: {
    maxWidth: '720px',
    margin: '0 auto',
    background: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
    padding: '24px',
    fontFamily: 'Arial, sans-serif',
  },
  title: {
    marginBottom: '20px',
    color: '#111827',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    color: '#374151',
    fontSize: '14px',
  },
  input: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    fontSize: '14px',
  },
  textarea: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    minHeight: '120px',
    fontSize: '14px',
    resize: 'vertical',
  },
  button: {
    alignSelf: 'flex-start',
    background: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 16px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  success: {
    background: '#dcfce7',
    color: '#166534',
    borderRadius: '8px',
    padding: '10px 12px',
    fontSize: '14px',
  },
  error: {
    background: '#fee2e2',
    color: '#991b1b',
    borderRadius: '8px',
    padding: '10px 12px',
    fontSize: '14px',
  },
}

export default function JobCreate() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    required_skills: '',
    min_experience: 0,
    location: '',
    employment_type: 'Full-time',
  })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return

    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const payload = {
        ...formData,
        required_skills: formData.required_skills
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean),
      }

      await api.post('/jobs', payload)
      setSuccess('Job posted successfully.')
      setTimeout(() => navigate('/recruiter/dashboard'), 800)
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to create job.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Post New Job</h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>
          Title
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Senior Frontend Developer"
            required
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Description
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the responsibilities and expectations"
            required
            style={styles.textarea}
          />
        </label>

        <label style={styles.label}>
          Required Skills
          <input
            name="required_skills"
            value={formData.required_skills}
            onChange={handleChange}
            placeholder="React, JavaScript, Teamwork"
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Minimum Experience (years)
          <input
            type="number"
            name="min_experience"
            value={formData.min_experience}
            onChange={handleChange}
            min="0"
            required
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Location
          <input
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Remote / New York / Bengaluru"
            required
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Employment Type
          <select
            name="employment_type"
            value={formData.employment_type}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Internship">Internship</option>
          </select>
        </label>

        {success && <div style={styles.success}>{success}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <button type="submit" style={styles.button} disabled={submitting}>
          {submitting ? 'Creating Job...' : 'Create Job'}
        </button>
      </form>
    </div>
  )
}
