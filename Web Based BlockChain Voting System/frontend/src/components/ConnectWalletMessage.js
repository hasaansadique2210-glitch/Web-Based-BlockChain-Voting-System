import React from 'react';
import styles from './ConnectWalletMessage.module.css'; // Import new CSS module

function ConnectWalletMessage({ connectWallet }) {
    return (
        <div className={styles.connectContainer}> {/* Use CSS module class */}
            <h1>Welcome to the Blockchain Voting System</h1>
            <p>Please connect your MetaMask wallet to continue.</p>
            <button onClick={connectWallet} className={styles.connectButton}> {/* Use CSS module class */}
                Connect Wallet
            </button>
        </div>
    );
}

export default ConnectWalletMessage;