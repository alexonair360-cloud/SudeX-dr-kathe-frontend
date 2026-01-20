import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useGoogleLogin } from '@react-oauth/google';
import { Toast } from '@capacitor/toast';
import { nativeGoogleLogin, isNative } from '../api/googleAuth';
import './Auth.css';

const Login = ({ isDarkMode, toggleDarkMode, onLoginSuccess }) => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('username', email);
            formData.append('password', password);

            const response = await api.post('/auth/login', formData, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });

            localStorage.setItem('token', response.data.access_token);
            if (onLoginSuccess) onLoginSuccess();
            navigate('/app');
        } catch (err) {
            const msg = err.response?.data?.detail || err.message || 'Login failed';
            setError(msg);
            await Toast.show({ text: `Login Error: ${msg}` });
        } finally {
            setLoading(false);
        }
    };

    const handleBackendGoogleAuth = async (token) => {
        await Toast.show({ text: 'Google Auth Success, connecting to backend...' });
        try {
            const response = await api.post('/auth/google', { token });
            localStorage.setItem('token', response.data.access_token);
            if (onLoginSuccess) onLoginSuccess();
            navigate('/app');
        } catch (err) {
            const msg = err.response?.data?.detail || err.message || 'Backend connection failed';
            setError('Google login failed. Please try again.');
            await Toast.show({ text: `Backend Error: ${msg}` });
        }
    };

    const loginWithWebGoogle = useGoogleLogin({
        onSuccess: (tokenResponse) => handleBackendGoogleAuth(tokenResponse.access_token),
        onError: async (error) => {
            console.error('Web Google Login Error:', error);
            setError('Google Login Failed');
            await Toast.show({ text: 'Google Login Screen failed to open' });
        },
    });

    const handleGoogleLogin = async () => {
        if (isNative()) {
            try {
                const result = await nativeGoogleLogin();
                console.log('Native login result received:', result);
                await handleBackendGoogleAuth(result.access_token);
            } catch (err) {
                console.error('Native Google Error Details:', {
                    message: err.message,
                    code: err.code,
                    error: err
                });
                setError(`Native Google Login Failed: ${err.message || 'Unknown error'}`);
                await Toast.show({
                    text: `Native Google Error: ${err.message || 'Please check if SHA-1 is configured in Google Cloud Console'}`,
                    duration: 'long'
                });
            }
        } else {
            loginWithWebGoogle();
        }
    };

    return (
        <div className={`auth-container ${isDarkMode ? 'dark' : 'light'}`}>
            <button className="icon-button theme-toggle-auth" onClick={toggleDarkMode}>
                <span className="material-icons-round">
                    {isDarkMode ? 'light_mode' : 'dark_mode'}
                </span>
            </button>

            <div className="auth-card">
                <div className="auth-header">
                    <div className="logo-container-large">
                        <img src="/project_logo_gif.gif" alt="Dr Kathe" className="app-logo-large" />
                    </div>
                    <h1 className="auth-title">Welcome Back</h1>
                    <p className="auth-subtitle">Login to continue your story journey</p>
                    <p className="auth-tagline">"Listen... feel... heal. Real stories. Real emotions"</p>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleLogin}>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div className="social-auth">
                    <div className="divider">or continue with</div>
                    <div className="google-login-container">
                        <button
                            type="button"
                            className="google-custom-btn"
                            onClick={handleGoogleLogin}
                        >
                            <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="Google" className="google-btn-icon" />
                            <span>Continue with Google</span>
                        </button>
                    </div>
                </div>

                <p className="auth-footer">
                    Don't have an account?
                    <Link to="/register" className="auth-link">Register</Link>
                </p>
            </div>
            <div className="bg-texture"></div>
        </div>
    );
};

export default Login;
