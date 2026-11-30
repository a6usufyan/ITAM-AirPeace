
import LoginForm from '../components/auth/LoginForm';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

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
                        )}`}> Contact Admin <ShieldCheck size={15} strokeWidth={2} />
                        </a>
                    </div>
                </div>
            </section>
        </main>
    );
}
