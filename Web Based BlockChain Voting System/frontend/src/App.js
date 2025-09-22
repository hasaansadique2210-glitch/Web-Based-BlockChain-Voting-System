// frontend/src/App.js (Corrected Hook Placement)
import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { ethers } from 'ethers';

import contractInfo from './contracts/Voting.json';
import styles from './App.module.css';

import LoginPage from './components/LoginPage';
import VoterRegistrationPage from './components/VoterRegistrationPage';
import AdminDashboard from './components/AdminDashboard';
import VotingPage from './components/VotingPage';
import ConnectWalletMessage from './components/ConnectWalletMessage';

const ADMIN_WALLET_ADDRESS = "0xFF4463164442544afed07E63Ee01F733D7c3Fcc4"; // <<< CRITICAL
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "123";

function App() {
    // --- All useState, useCallback, useEffect hooks MUST be at the top level ---
    const [contract, setContract] = useState(null);
    const [account, setAccount] = useState(null);
    const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
    const [isWalletConnected, setIsWalletConnected] = useState(false);
    const [registeredVotersList, setRegisteredVotersList] = useState([]);
    const [isRegisteredVoterForRouting, setIsRegisteredVoterForRouting] = useState(false);

    const isCurrentUserRegisteredVoter = useCallback(async () => {
        if (!contract || !account) {
            // console.log("isCurrentUserRegisteredVoter: Contract or account not available.");
            return false;
        }
        try {
            // console.log(`isCurrentUserRegisteredVoter: Checking status for ${account}`);
            const voterStatus = await contract.getVoterStatus(account);
            // console.log(`isCurrentUserRegisteredVoter: Status for ${account} - isRegistered: ${voterStatus[0]}`);
            return voterStatus[0];
        } catch (error) {
            console.error("Error checking voter registration status in isCurrentUserRegisteredVoter:", error);
            return false;
        }
    }, [contract, account]);

    useEffect(() => {
        const checkVoterStatus = async () => {
            if (account && contract) {
                // console.log("App.js useEffect: Checking voter status for routing...");
                const registered = await isCurrentUserRegisteredVoter();
                setIsRegisteredVoterForRouting(registered);
                // console.log("App.js useEffect: isRegisteredVoterForRouting set to:", registered);
            } else {
                setIsRegisteredVoterForRouting(false);
            }
        };
        checkVoterStatus();
    }, [account, contract, isCurrentUserRegisteredVoter, registeredVotersList]);


    // --- Functions can be defined after hooks ---
    const connectWallet = async () => {
        if (window.ethereum) {
            try {
                const web3Provider = new ethers.BrowserProvider(window.ethereum);
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                if (accounts.length === 0) {
                    console.log("No accounts found."); return;
                }
                const currentAccount = accounts[0].toLowerCase();
                setAccount(currentAccount);
                setIsWalletConnected(true);
                const web3Signer = await web3Provider.getSigner();
                
                console.log("App.js: Attempting to instantiate contract with address:", contractInfo.address);
                const votingContract = new ethers.Contract(contractInfo.address, contractInfo.abi, web3Signer);
                setContract(votingContract);
                console.log("App.js: Contract instance created:", votingContract ? "Yes" : "No");
                if(votingContract && typeof votingContract.getAddress === 'function') console.log("App.js: Contract target address from instance:", await votingContract.getAddress());

                window.ethereum.on('accountsChanged', (newAccounts) => {
                    if (newAccounts.length > 0) {
                        const newAccountLower = newAccounts[0].toLowerCase();
                        setAccount(newAccountLower);
                        if (newAccountLower !== ADMIN_WALLET_ADDRESS.toLowerCase()) {
                            setIsAdminLoggedIn(false);
                        }
                    } else {
                        setAccount(null); setContract(null); setIsAdminLoggedIn(false); setIsWalletConnected(false);
                    }
                });
            } catch (error) {
                console.error("Error connecting wallet:", error);
                alert(`Failed to connect wallet: ${error.message || "Unknown error"}`);
            }
        } else {
            alert("MetaMask not detected!");
        }
    };

    const handleAdminLogin = (username, password) => {
        // ... (same as before)
        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
            if (account && account.toLowerCase() === ADMIN_WALLET_ADDRESS.toLowerCase()) {
                setIsAdminLoggedIn(true);
                return true;
            } else {
                alert("Admin wallet not connected or incorrect. Please connect the admin wallet in MetaMask.");
                return false;
            }
        }
        alert("Invalid admin credentials.");
        return false;
    };
    
    const handleAdminLogout = () => {
        setIsAdminLoggedIn(false);
    };

    const handleVoterRegister = async (voterDetails) => {
        // ... (same as the version with pre-checks and explicit gasLimit from my previous "COMPLETE App.js" response)
        if (!contract || !account) {
            alert("Contract or account not available for registration.");
            console.error("handleVoterRegister: Contract or account is null.", { contractExists: !!contract, accountExists: !!account });
            return false;
        }

        const currentAccountForRegistration = account.toLowerCase();
        console.log(`App.js: PRE-CHECKS for selfRegisterVoter by account: ${currentAccountForRegistration}`);
        if(contract && typeof contract.getAddress === 'function') console.log(`App.js: Target contract address for checks: ${await contract.getAddress()}`);

        try {
            const contractAdminAddress = (await contract.admin()).toLowerCase();
            const isCallerTheContractAdmin = currentAccountForRegistration === contractAdminAddress;
            console.log(`App.js: PRE-CHECK - Current account (${currentAccountForRegistration})`);
            console.log(`App.js: PRE-CHECK - Contract admin from chain (${contractAdminAddress})`);
            console.log(`App.js: PRE-CHECK - Is caller the contract admin? : ${isCallerTheContractAdmin}`);

            if (isCallerTheContractAdmin) {
                alert("Pre-check failed: This account is the contract admin. Admins cannot self-register as voters using this form.");
                console.log("App.js: Registration blocked by pre-check (caller is admin).");
                return false;
            }

            const voterStatus = await contract.getVoterStatus(currentAccountForRegistration);
            const isCallerAlreadyRegistered = voterStatus[0];
            console.log(`App.js: PRE-CHECK - Current account (${currentAccountForRegistration}) is already registered on contract? : ${isCallerAlreadyRegistered}`);

            if (isCallerAlreadyRegistered) {
                alert("Pre-check failed: This account is already registered as a voter on the blockchain.");
                console.log("App.js: Registration blocked by pre-check (caller already registered on chain).");
                if (!registeredVotersList.find(v => v.walletAddress.toLowerCase() === voterDetails.walletAddress.toLowerCase())) {
                    setRegisteredVotersList(prev => [...prev, voterDetails]);
                }
                return false;
            }

            console.log("App.js: Pre-checks passed. Attempting to call contract.selfRegisterVoter()");
            const options = { gasLimit: 300000 };
            const tx = await contract.selfRegisterVoter(options);

            console.log("App.js: selfRegisterVoter transaction sent, hash:", tx.hash, "Waiting for mining...");
            await tx.wait();
            console.log("App.js: Voter self-registration transaction successful and mined.");

            if (!registeredVotersList.find(v => v.walletAddress.toLowerCase() === voterDetails.walletAddress.toLowerCase())) {
               setRegisteredVotersList(prev => [...prev, voterDetails]);
            }
            alert(`${voterDetails.name} registered successfully!`);
            return true;

        } catch (error) {
            console.error("App.js: Error during self-registration process (could be in pre-checks or actual transaction):", error);
            let detailedMessage = "Error during self-registration. ";
            if (error.reason) {
                detailedMessage += `Reason: ${error.reason}. `;
            } else if (error.data && typeof error.data === 'string' && error.data.startsWith('0x')) {
                try {
                    const iface = new ethers.Interface(contractInfo.abi);
                    const decodedError = iface.parseError(error.data);
                    if (decodedError) {
                        detailedMessage += `Contract Revert: ${decodedError.name}(${decodedError.args.join(', ')}). `;
                    } else {
                        detailedMessage += `Raw revert data: ${error.data}. `;
                    }
                } catch (e) {
                    detailedMessage += `Could not decode revert data: ${error.data}. `;
                }
            } else if (error.data && error.data.message) {
                detailedMessage += `Details: ${error.data.message}. `;
            } else if (error.message) {
                detailedMessage += error.message;
            }
            if (error.code) {
                detailedMessage += ` (Code: ${error.code})`;
            }
            if (error.code === 'CALL_EXCEPTION' && error.info?.error?.message) {
                 detailedMessage += ` Nested Info: ${error.info.error.message}`;
            }
            alert(detailedMessage);
            return false;
        }
    };

    // Optional debug logs can be placed here, AFTER all hook definitions
    // console.log("App.js render: Account state:", account);
    // console.log("App.js render: ADMIN_WALLET_ADDRESS (UI Admin):", ADMIN_WALLET_ADDRESS);

    // --- Conditional return for wallet connection ---
    if (!isWalletConnected) {
        return (
            <Router>
                <div>
                    <ConnectWalletMessage connectWallet={connectWallet} />
                    <p style={{textAlign: 'center', marginTop: '20px'}}>
                        Or go to <Link to="/login">Login Page</Link> if you think your wallet is connected elsewhere.
                    </p>
                </div>
            </Router>
        );
    }

    // --- Main app return if wallet is connected ---
    return (
        <Router>
            <div className={styles.app}>
                <nav className={styles.navbar}>
                    <div className={styles.navLinks}>
                        {!isAdminLoggedIn && <Link to="/login">Login</Link>}
                        {isAdminLoggedIn && (
                            <>
                                <Link to="/admin">Admin Dashboard</Link>
                                <Link to="/login" onClick={handleAdminLogout} style={{marginLeft: '15px', cursor: 'pointer'}}>Logout</Link>
                            </>
                        )}
                        {(isRegisteredVoterForRouting && !isAdminLoggedIn) && <Link to="/vote">Vote</Link>}
                        {(!isRegisteredVoterForRouting && !isAdminLoggedIn && account && contract) &&
                            <Link to="/register-voter">Register to Vote</Link>
                        }
                    </div>
                    <div className={styles.accountInfo}>
                        {account && <p>Connected: {account.substring(0, 6)}...{account.substring(account.length - 4)}</p>}
                    </div>
                </nav>

                <main className={styles.mainContent}>
                    <Routes>
                        <Route path="/login" element={
                            <LoginPage
                                handleAdminLogin={handleAdminLogin}
                                isAdminLoggedIn={isAdminLoggedIn}
                                isAdminWalletConnected={account?.toLowerCase() === ADMIN_WALLET_ADDRESS.toLowerCase()}
                            />}
                        />
                        <Route path="/register-voter" element={
                            (account && contract) ? (
                                <VoterRegistrationPage
                                    onRegister={handleVoterRegister}
                                    connectedAccount={account}
                                    contract={contract}
                                />
                            ) : (
                                <Navigate to="/login" replace state={{ message: "Please connect your wallet to register." }} />
                            )
                        }/>
                       <Route path="/admin" element={
                            isAdminLoggedIn && account?.toLowerCase() === ADMIN_WALLET_ADDRESS.toLowerCase() ? (
                                <AdminDashboard
                                    contract={contract}
                                    account={account}
                                    registeredVotersList={registeredVotersList}
                                />
                            ) : (
                                <Navigate to="/login" replace state={{ message: "Admin access required or you have logged out." }} />
                            )
                        }/>
                        <Route path="/vote" element={
                            isRegisteredVoterForRouting && !isAdminLoggedIn && account && contract ? (
                                <VotingPage
                                    contract={contract}
                                    account={account}
                                />
                            ) : (
                                <Navigate to="/login" replace state={{ message: "Please register as a voter or ensure you are not logged in as admin to vote." }} />
                            )
                        }/>
                        <Route path="/" element={
                            <Navigate to={
                                isAdminLoggedIn ? "/admin" :
                                isRegisteredVoterForRouting ? "/vote" :
                                "/login"
                            } replace />
                        }/>
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;