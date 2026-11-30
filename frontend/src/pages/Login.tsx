
import LoginForm from '../components/auth/LoginForm';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

function AdminShieldIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <circle cx="12" cy="10.5" r="1.5" fill="currentColor" stroke="none" />
            <path d="M12 12v3" />
        </svg>
    );
}

export default function Login() {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="auth-loading">Loading...</div>;
    }

    if (user) {
        return (
            <Navigate
                to={
                    user.role === 'Department Officer'
                        ? '/officer/dashboard'
                        : '/dashboard'
                }
                replace
            />
        );
    }

    return (
        <main className="login-page">
            <section className="login-visual">
                <img
                    src="/images/itam-illustration.png"
                    alt="IT asset inventory showing registered equipment"
                    className="login-illustration"
                />
            </section>

            <section className="login-panel">
                <div className="login-content">
                    <header className="login-heading">
                        <h1>Sign In</h1>
                        <p>Using your work account</p>
                    </header>

                    <LoginForm />

                    <div className="login-help">
                        <h2>Forgot password?</h2>
                        <p>
                            You'll need to contact your system administrator
                            to reset your password.
                        </p>

                        <a className="contact-admin" href={`mailto:${import.meta.env.VITE_ADMIN_EMAIL}?subject=${encodeURIComponent('Air Peace ITAM - Account Assistance'
                        )}&body=${encodeURIComponent('Hello Administrator,\n\nI need assistance with my Air Peace ITAM account.\n\nThank you.'
                        )}`}> Contact Admin <AdminShieldIcon />
                        </a>
                    </div>
                </div>
            </section>
        </main>
    );
}
