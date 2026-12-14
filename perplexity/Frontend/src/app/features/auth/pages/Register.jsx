import React, { useState } from 'react'
import { Link } from 'react-router'
import axios from 'axios'
import './register.css'

// const API_URL = 'http://localhost:3000/api/auth'

const BASE_URL = import.meta.env.PROD ? '' : 'http://localhost:3000'
const API_URL = `${BASE_URL}/api/auth`

// validator ({ errors: [{ msg }] }) aur controller ({ message }) dono ke errors padhta hai
const getErrorMessage = (err, fallback) => {
  const data = err?.response?.data
  return data?.errors?.[0]?.msg || data?.errors?.[0]?.message || data?.message || err?.message || fallback
}

const Register = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const submitForm = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await axios.post(
        `${API_URL}/register`,
        { username, email, password },
        { withCredentials: true }
      )
      setSent(true)
    } catch (err) {
      console.error('Register failed:', JSON.stringify(err.response?.data) || err.message)
      setError(getErrorMessage(err, 'Registration failed. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <section className="pz-auth">
        <div className="pz-auth__card">
          <h1 className="pz-auth__title">Check your email</h1>
          <p className="pz-auth__lead">
            We sent a verification link to {email}. Click it to activate your
            account, then log in.
          </p>
          <p className="pz-auth__foot">
            <Link to="/login" className="pz-auth__link">
              Go to login
            </Link>
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="pz-auth">
      <div className="pz-auth__card">
        <h1 className="pz-auth__title">Create account</h1>
        <p className="pz-auth__lead">
          Register with your username, email, and password.
        </p>

        <form onSubmit={submitForm} className="pz-auth__form">
          <div className="pz-auth__field">
            <label htmlFor="username" className="pz-auth__label">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Choose a username"
              autoComplete="username"
              required
              className="pz-auth__input"
            />
          </div>

          <div className="pz-auth__field">
            <label htmlFor="email" className="pz-auth__label">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="pz-auth__input"
            />
          </div>

          <div className="pz-auth__field">
            <label htmlFor="password" className="pz-auth__label">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              autoComplete="new-password"
              required
              className="pz-auth__input"
            />
          </div>

          {error && (
            <p className="pz-auth__error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="pz-auth__submit" disabled={loading}>
            {loading ? 'Sending…' : 'Register'}
          </button>
        </form>

        <p className="pz-auth__foot">
          Already have an account?{' '}
          <Link to="/login" className="pz-auth__link">
            Log in
          </Link>
        </p>
      </div>
    </section>
  )
}

export default Register
