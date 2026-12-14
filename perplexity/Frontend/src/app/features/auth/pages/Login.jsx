import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../hook/useAuth'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router'
import './login.css'


// validator ({ errors: [{ msg }] }) aur controller ({ message }) dono ke errors padhta hai
const getErrorMessage = (err, fallback) => {
  const data = err?.response?.data
  return data?.errors?.[0]?.msg || data?.errors?.[0]?.message || data?.message || err?.message || fallback
}

const VERIFY_MESSAGES = {
    true: 'Email verified. You can log in now.',
    expired: 'That verification link has expired. Register again or request a new link.',
    invalid: 'That verification link is not valid.',
}

const Login = () => {
    const [ email, setEmail ] = useState('')
    const [ password, setPassword ] = useState('')
    const [ error, setError ] = useState('')
    const [ submitting, setSubmitting ] = useState(false)

    const user = useSelector(state => state.auth.user)
    const loading = useSelector(state => state.auth.loading)

    const { handleLogin } = useAuth()
    const navigate = useNavigate()
    const [ searchParams ] = useSearchParams()
    const verifyNotice = VERIFY_MESSAGES[ searchParams.get('verified') ]

    const submitForm = async (event) => {
        event.preventDefault()
        setError('')
        setSubmitting(true)

        try {
            await handleLogin({ email, password })
            navigate('/')
        } catch (err) {
            setError(getErrorMessage(err, 'Login failed. Please try again.'))
        } finally {
            setSubmitting(false)
        }
    }

    if (!loading && user) {
        return <Navigate to="/" replace />
    }

    return (
        <section className="pz-auth">
            <div className="pz-auth__card">
                <h1 className="pz-auth__title">Welcome back</h1>
                <p className="pz-auth__lead">
                    Sign in with your email and password.
                </p>

                {verifyNotice && (
                    <p className="pz-auth__lead" role="status">{verifyNotice}</p>
                )}

                <form onSubmit={submitForm} className="pz-auth__form">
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
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                            className="pz-auth__input"
                        />
                    </div>

                    {error && (
                        <p className="pz-auth__error" role="alert">
                            {error}
                        </p>
                    )}

                    <button type="submit" className="pz-auth__submit" disabled={submitting}>
                        {submitting ? 'Logging in…' : 'Log in'}
                    </button>
                </form>

                <p className="pz-auth__foot">
                    Don&apos;t have an account?{' '}
                    <Link to="/register" className="pz-auth__link">
                        Register
                    </Link>
                </p>
            </div>
        </section>
    )
}

export default Login
