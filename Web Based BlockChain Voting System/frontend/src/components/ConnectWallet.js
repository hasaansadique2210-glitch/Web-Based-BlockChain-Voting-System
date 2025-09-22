import React, { useContext } from 'react';
import { Web3Context } from '../contexts/Web3Context';

function ConnectWallet() {
    // Destructure connectWallet, account, and isLoading from the context
    const { account, connectWallet, isLoading } = useContext(Web3Context);

    const handleConnectClick = async () => {
        console.log("ConnectWallet.js: 'Connect Wallet' button clicked.");
        // Call the connectWallet function from the context.
        // Pass `false` to indicate this is a manual connection attempt, not auto-connect.
        if (connectWallet) {
            await connectWallet(false);
        } else {
            console.error("ConnectWallet.js: connectWallet function not found in context!");
            alert("Error: Wallet connection function is not available.");
        }
    };

    return (
        <div>
            {!account ? (
                <button onClick={handleConnectClick} disabled={isLoading}>
                    {isLoading ? "Connecting..." : "Connect Wallet"}
                </button>
            ) : (
                // Display the connected account, truncated for better UI
                <p>
                    Wallet Connected: {account.substring(0, 6)}...{account.substring(account.length - 4)}
                </p>
            )}
        </div>
    );
}

export default ConnectWallet;