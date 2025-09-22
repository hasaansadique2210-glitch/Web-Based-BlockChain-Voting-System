// frontend/src/components/VoterRegistrationPage.js
import React, { useState, useEffect, useCallback } from 'react'; // Added useCallback
import { Link, useNavigate } from 'react-router-dom';      // Added Link
import styles from './Form.module.css';

// We need a way to check if the current user is already registered ON-CHAIN
// This would ideally come from App.js or a shared context, but for simplicity
// we can pass the contract instance here if App.js is modified to do so,
// or just rely on the user clicking the main "Vote" link if they know they are registered.
// For now, let's keep it simple and focus on the redirect after successful registration.
// The App.js already has logic to show the "Vote" link if registered.

function VoterRegistrationPage({ onRegister, connectedAccount, contract }) { // Added contract prop
    const [name, setName] = useState('');
    const [dob, setDob] = useState('');
    const [cnic, setCnic] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isAlreadyRegisteredOnChain, setIsAlreadyRegisteredOnChain] = useState(false);
    const navigate = useNavigate();

    const checkIfRegistered = useCallback(async () => {
        if (contract && connectedAccount) {
            try {
                const voterStatus = await contract.getVoterStatus(connectedAccount); // [isRegistered, hasVoted, votedForId]
                setIsAlreadyRegisteredOnChain(voterStatus[0]); // Check isRegistered
            } catch (error) {
                console.error("VoterRegPage: Error checking on-chain registration status:", error);
                // Keep isAlreadyRegisteredOnChain as false, user can still try to register
            }
        }
    }, [contract, connectedAccount]);

    useEffect(() => {
        if (!connectedAccount) {
            alert("Please connect your wallet first!");
            navigate('/login');
        } else {
            checkIfRegistered();
        }
    }, [connectedAccount, navigate, checkIfRegistered]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isAlreadyRegisteredOnChain) {
            alert("Your wallet is already registered on the blockchain. You can proceed to vote.");
            navigate('/vote');
            return;
        }

        if (!name || !dob || !cnic) {
            alert("Please fill in all fields.");
            return;
        }
        if (!connectedAccount) {
            alert("Wallet not connected. Cannot register.");
            return;
        }

        const cnicPattern = /^[0-9]{5}-[0-9]{7}-[0-9]{1}$|^[0-9]{13}$/;
        if (!cnicPattern.test(cnic)) {
            alert("Invalid CNIC format. Use XXXXX-XXXXXXX-X or XXXXXXXXXXXXX.");
            return;
        }
        setIsLoading(true);
        const voterDetails = {
            name,
            dob,
            cnic,
            walletAddress: connectedAccount.toLowerCase()
        };

        const success = await onRegister(voterDetails); // This calls App.js's handleVoterRegister
        if (success) {
            // App.js handleVoterRegister already shows an alert
            navigate('/vote'); // Navigate to vote page on successful registration
        }
        setIsLoading(false);
    };

    return (
        <div className={styles.formContainer}>
            <h2>Voter Registration</h2>
            {connectedAccount ? (
                <p className={styles.infoText}>Registering with wallet: <strong>{connectedAccount}</strong></p>
            ) : (
                <p className={styles.errorMessage}>Please connect your wallet to register.</p>
            )}

            {isAlreadyRegisteredOnChain && (
                <div style={{textAlign: 'center', marginBottom: '20px'}}>
                    <p className={styles.infoText} style={{color: 'green'}}>Your wallet is already registered on the blockchain!</p>
                    <Link to="/vote" className={styles.linkButton} style={{backgroundColor: '#2ecc71', color: 'white'}}>
                        Go to Voting Page
                    </Link>
                    <hr className={styles.separator} />
                    <p className={styles.infoText}>Or, if the details below are incorrect/for a different person using this wallet, you can attempt to fill the form (this won't re-register on chain if already done).</p>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className={styles.formGroup}>
                    <label htmlFor="regName">Full Name:</label> {/* Changed ID to avoid conflict */}
                    <input id="regName" type="text" value={name} onChange={(e) => setName(e.target.value)} required disabled={isLoading || isAlreadyRegisteredOnChain}/>
                </div>
                <div className={styles.formGroup}>
                    <label htmlFor="regDob">Date of Birth:</label> {/* Changed ID */}
                    <input id="regDob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} required disabled={isLoading || isAlreadyRegisteredOnChain}/>
                </div>
                <div className={styles.formGroup}>
                    <label htmlFor="regCnic">CNIC (e.g., 12345-1234567-1):</label> {/* Changed ID */}
                    <input id="regCnic" type="text" value={cnic} onChange={(e) => setCnic(e.target.value)} placeholder="XXXXX-XXXXXXX-X" required disabled={isLoading || isAlreadyRegisteredOnChain}/>
                </div>
                {!isAlreadyRegisteredOnChain && (
                    <button type="submit" className={styles.submitButton} disabled={!connectedAccount || isLoading}>
                        {isLoading ? "Registering..." : "Register"}
                    </button>
                )}
                {isAlreadyRegisteredOnChain && (
                     <p className={styles.infoText}>Details form disabled as wallet is already registered on-chain.</p>
                )}
            </form>
        </div>
    );
}

export default VoterRegistrationPage;