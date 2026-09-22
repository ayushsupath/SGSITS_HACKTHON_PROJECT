import { useEffect, useState } from 'react'

import api from '../api/axiosConfig'

const emptyEducationRow = () => ({ degree: '', institution: '', year: '' })
const emptyExperienceRow = () => ({ title: '', company: '', years: '', description: '' })

const styles = {
  card: {
    maxWidth: '900px',
    margin: '0 auto',
    background: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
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
    gap: '18px',
  },
  section: {
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    padding: '16px',
    background: '#f9fafb',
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
  rowGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '12px',
    marginBottom: '10px',
  },
  rowActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: '6px',
  },
  button: {
    background: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 16px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  secondaryButton: {
    background: '#e5e7eb',
    color: '#111827',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  dangerButton: {
    background: '#ef4444',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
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

export default function CandidateProfile() {
  const [isEditing, setIsEditing] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    contact_info: '',
    skills: '',
    resume_text: '',
    education: [emptyEducationRow()],
    experience: [emptyExperienceRow()],
  })

  const fetchProfile = async () => {
    try {
      const response = await api.get('/candidates/profile')
      const profile = response.data

      setIsEditing(true)
      setFormData({
        name: profile.name || '',
        contact_info: profile.contact_info || '',
        skills: (profile.skills || []).join(', '),
        resume_text: profile.resume_text || '',
        education: (profile.education || []).length
          ? profile.education.map((item) => ({
              degree: item.degree || '',
              institution: item.institution || '',
              year: item.year || '',
            }))
          : [emptyEducationRow()],
        experience: (profile.experience || []).length
          ? profile.experience.map((item) => ({
              title: item.title || '',
              company: item.company || '',
              years: item.years || '',
              description: item.description || '',
            }))
          : [emptyExperienceRow()],
      })
    } catch (err) {
      if (err.response?.status === 404) {
        setIsEditing(false)
        setFormData({
          name: '',
          contact_info: '',
          skills: '',
          resume_text: '',
          education: [emptyEducationRow()],
          experience: [emptyExperienceRow()],
        })
      } else {
        setError('Unable to load profile.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const updateNestedField = (section, index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }))
  }

  const addEducationRow = () => {
    setFormData((prev) => ({ ...prev, education: [...prev.education, emptyEducationRow()] }))
  }

  const removeEducationRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  const addExperienceRow = () => {
    setFormData((prev) => ({ ...prev, experience: [...prev.experience, emptyExperienceRow()] }))
  }

  const removeExperienceRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return

    setError('')
    setSuccess('')
    setSubmitting(true)

    const payload = {
      name: formData.name,
      contact_info: formData.contact_info,
      skills: formData.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean),
      resume_text: formData.resume_text,
      education: formData.education.filter(
        (row) => row.degree || row.institution || row.year,
      ),
      experience: formData.experience.filter(
        (row) => row.title || row.company || row.years || row.description,
      ),
    }

    try {
      if (isEditing) {
        await api.patch('/candidates/profile', payload)
      } else {
        await api.post('/candidates/profile', payload)
      }

      setSuccess('Profile saved successfully.')
      setIsEditing(true)
      fetchProfile()
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to save profile.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="loading-state">Loading profile...</div>
  }

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>{isEditing ? 'Edit Profile' : 'Create Profile'}</h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>
          Full Name
          <input
            value={formData.name}
            onChange={(event) => setFormData((prev) => ({ ...prev, name: event.target.value }))}
            required
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Contact Info
          <input
            value={formData.contact_info}
            onChange={(event) => setFormData((prev) => ({ ...prev, contact_info: event.target.value }))}
            placeholder="email, phone, LinkedIn"
            required
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Skills
          <input
            value={formData.skills}
            onChange={(event) => setFormData((prev) => ({ ...prev, skills: event.target.value }))}
            placeholder="React, Python, SQL"
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Resume Text
          <textarea
            value={formData.resume_text}
            onChange={(event) => setFormData((prev) => ({ ...prev, resume_text: event.target.value }))}
            placeholder="Paste your resume summary or full resume text"
            style={styles.textarea}
          />
        </label>

        <div style={styles.section}>
          <h3>Education</h3>
          {formData.education.map((row, index) => (
            <div key={`edu-${index}`}>
              <div style={styles.rowGrid}>
                <label style={styles.label}>
                  Degree
                  <input
                    value={row.degree}
                    onChange={(event) => updateNestedField('education', index, 'degree', event.target.value)}
                    style={styles.input}
                  />
                </label>

                <label style={styles.label}>
                  Institution
                  <input
                    value={row.institution}
                    onChange={(event) => updateNestedField('education', index, 'institution', event.target.value)}
                    style={styles.input}
                  />
                </label>

                <label style={styles.label}>
                  Year
                  <input
                    value={row.year}
                    onChange={(event) => updateNestedField('education', index, 'year', event.target.value)}
                    style={styles.input}
                  />
                </label>
              </div>

              {formData.education.length > 1 && (
                <div style={styles.rowActions}>
                  <button type="button" onClick={() => removeEducationRow(index)} style={styles.dangerButton}>
                    Remove
                  </button>
                </div>
              )}
            </div>
          ))}

          <button type="button" onClick={addEducationRow} style={{ ...styles.secondaryButton, marginTop: '12px' }}>
            Add Education
          </button>
        </div>

        <div style={styles.section}>
          <h3>Experience</h3>
          {formData.experience.map((row, index) => (
            <div key={`exp-${index}`}>
              <div style={styles.rowGrid}>
                <label style={styles.label}>
                  Title
                  <input
                    value={row.title}
                    onChange={(event) => updateNestedField('experience', index, 'title', event.target.value)}
                    style={styles.input}
                  />
                </label>

                <label style={styles.label}>
                  Company
                  <input
                    value={row.company}
                    onChange={(event) => updateNestedField('experience', index, 'company', event.target.value)}
                    style={styles.input}
                  />
                </label>

                <label style={styles.label}>
                  Years
                  <input
                    value={row.years}
                    onChange={(event) => updateNestedField('experience', index, 'years', event.target.value)}
                    style={styles.input}
                  />
                </label>
              </div>

              <label style={styles.label}>
                Description
                <textarea
                  value={row.description}
                  onChange={(event) => updateNestedField('experience', index, 'description', event.target.value)}
                  style={styles.textarea}
                />
              </label>

              {formData.experience.length > 1 && (
                <div style={styles.rowActions}>
                  <button type="button" onClick={() => removeExperienceRow(index)} style={styles.dangerButton}>
                    Remove
                  </button>
                </div>
              )}
            </div>
          ))}

          <button type="button" onClick={addExperienceRow} style={{ ...styles.secondaryButton, marginTop: '12px' }}>
            Add Experience
          </button>
        </div>

        {success && <div style={styles.success}>{success}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <button type="submit" style={styles.button} disabled={submitting}>
          {submitting ? (isEditing ? 'Saving Changes...' : 'Creating Profile...') : (isEditing ? 'Save Changes' : 'Create Profile')}
        </button>
      </form>
    </div>
  )
}
