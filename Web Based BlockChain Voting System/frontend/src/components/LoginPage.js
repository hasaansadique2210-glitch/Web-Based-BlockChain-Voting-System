// frontend/src/components/LoginPage.js
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import styles from './Form.module.css';

function LoginPage({ handleAdminLogin, isAdminLoggedIn, isAdminWalletConnected }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const message = location.state?.message;

    const onAdminLogin = (e) => {
        e.preventDefault();
        if (!isAdminWalletConnected) {
            alert("Admin wallet is not connected. Please connect the designated admin wallet in MetaMask.");
            return;
        }
        if (handleAdminLogin(username, password)) {
            navigate('/admin');
        } else {
            setPassword('');
        }
    };

    if (isAdminLoggedIn) {
         navigate('/admin', { replace: true });
         return null;
    }

    return (
        <div className={styles.formContainer}>
            <h2>Login</h2>
            {message && <p className={styles.errorMessage}>{message}</p>}

            <form onSubmit={onAdminLogin}>
                <h3>Admin Login</h3>
                {!isAdminWalletConnected && <p className={styles.warningText}>Warning: The designated admin wallet is not connected via MetaMask.</p>}
                <div className={styles.formGroup}>
                    <label htmlFor="username">Username:</label>
                    <input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
                </div>
                <div className={styles.formGroup}>
                    <label htmlFor="password">Password:</label>
                    <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <button type="submit" className={styles.submitButton} disabled={!isAdminWalletConnected}>
                    Admin Login
                </button>
            </form>

            <hr className={styles.separator} />

            <div>
                <h3>Voter Area</h3>
                <p className={styles.infoText}>New voter? Register here:</p>
                <Link to="/register-voter" className={styles.linkButton}>
                    Register as Voter
                </Link>
                <p className={styles.infoText} style={{ marginTop: '15px' }}>
                    Already registered? Connect your wallet and you may be redirected,
                    <br /> {/* Added line break for better readability */}
                    or use the <Link to="/vote" style={{fontWeight: 'bold'}}>Vote Page</Link> link directly.
                </p>
            </div>
        </div>
    );
}

export default LoginPage;