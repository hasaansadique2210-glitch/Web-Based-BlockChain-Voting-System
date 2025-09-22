import React, { createContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import VotingContractData from '../contracts/Voting.json'; // This path should be correct now

export const Web3Context = createContext();

const votingStateMap = ["NotStarted", "Running", "Ended"];

export const Web3Provider = ({ children }) => {
    const [account, setAccount] = useState(null);
    // provider is not directly stored in state as signer is derived from it and is sufficient for most needs
    // If you need provider for read-only operations without a signer, you can store it.
    // const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [contract, setContract] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [currentVotingState, setCurrentVotingState] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [candidates, setCandidates] = useState([]);
    const [voterStatus, setVoterStatus] = useState({ isRegistered: false, hasVoted: false, votedCandidateId: 0 });

    const contractAddress = VotingContractData.address;
    const contractABI = VotingContractData.abi;

    const fetchCandidates = useCallback(async (currentContract) => {
        if (!currentContract) return;
        try {
            const count = await currentContract.candidatesCount();
            const fetchedCandidates = [];
            for (let i = 1; i <= count; i++) {
                const candidateData = await currentContract.getCandidate(i);
                fetchedCandidates.push({
                    id: Number(candidateData[0]), // Ethers v6 often returns BigInt, convert to Number
                    name: candidateData[1],
                    voteCount: Number(candidateData[2])
                });
            }
            setCandidates(fetchedCandidates);
        } catch (error) {
            console.error("Error fetching candidates:", error);
            setCandidates([]); // Reset on error
        }
    }, []); // No external dependencies that change frequently if contract instance is passed in

    const fetchVoterStatus = useCallback(async (currentContract, currentAccount) => {
        if (!currentContract || !currentAccount) return;
        try {
            const statusData = await currentContract.getVoterStatus(currentAccount);
            setVoterStatus({
                isRegistered: statusData[0],
                hasVoted: statusData[1],
                votedCandidateId: Number(statusData[2])
            });
        } catch (error) {
            console.error("Error fetching voter status:", error);
            setVoterStatus({ isRegistered: false, hasVoted: false, votedCandidateId: 0 }); // Reset on error
        }
    }, []); // No external dependencies if contract and account are passed in

    const connectWallet = useCallback(async (isAutoConnect = false) => {
        console.log(`connectWallet called. isAutoConnect: ${isAutoConnect}`);
        setIsLoading(true);
        try {
            if (typeof window.ethereum === 'undefined') {
                alert("Please install MetaMask!");
                setIsLoading(false);
                return;
            }

            const web3Provider = new ethers.BrowserProvider(window.ethereum); // Ethers v6
            let accounts;

            if (isAutoConnect) {
                accounts = await web3Provider.send("eth_accounts", []);
                if (accounts.length === 0) {
                    console.log("Auto-connect: No pre-approved accounts found.");
                    setIsLoading(false);
                    return; // Don't force pop-up for auto-connect
                }
            } else {
                accounts = await web3Provider.send("eth_requestAccounts", []);
                if (accounts.length === 0) {
                    console.log("Manual connect: No accounts selected by user.");
                    // User might have cancelled the MetaMask request
                    setIsLoading(false);
                    return;
                }
            }

            const currentAccount = accounts[0];
            const web3Signer = await web3Provider.getSigner(currentAccount); // Get signer for the specific account

            setAccount(currentAccount);
            setSigner(web3Signer);

            const votingContractInstance = new ethers.Contract(contractAddress, contractABI, web3Signer);
            setContract(votingContractInstance);

            console.log("Account connected:", currentAccount);
            console.log("Contract instantiated with address:", contractAddress);

            // Fetch initial contract and user-specific data
            const owner = await votingContractInstance.owner();
            setIsAdmin(currentAccount.toLowerCase() === owner.toLowerCase());
            console.log("Is Admin:", currentAccount.toLowerCase() === owner.toLowerCase());

            const state = await votingContractInstance.currentVotingState();
            setCurrentVotingState(Number(state)); // Ensure it's a number for the map
            console.log("Current Voting State:", Number(state));

            await fetchCandidates(votingContractInstance);
            await fetchVoterStatus(votingContractInstance, currentAccount);

        } catch (error) {
            console.error("Error in connectWallet:", error);
            // Avoid alerting for "user rejected" or "no accounts found on auto" type errors
            // which are common and not necessarily "errors" the user needs to be alerted about aggressively.
            if (error.code !== 4001 && !isAutoConnect) { // 4001 is user rejected request
                 alert("Error connecting wallet. Check console for details.");
            } else if (isAutoConnect && error.message.includes("No accounts found")) {
                console.log("Auto-connect: No accounts, no alert needed.");
            } else if (error.code !== 4001) { // For other errors during auto-connect
                 console.warn("Warning during auto-connect:", error.message)
            }
        }
        setIsLoading(false);
    }, [contractAddress, contractABI, fetchCandidates, fetchVoterStatus]); // Dependencies for useCallback

    const refreshAllData = useCallback(async () => {
      if (contract && account && signer) { // Ensure signer is also available for contract re-instantiation if needed
        console.log("Refreshing all data...");
        setIsLoading(true);
        try {
            // Re-create contract instance with current signer to be safe, though not always necessary
            // if signer hasn't changed. However, if provider/network changed, it's good.
            const currentContractInstance = new ethers.Contract(contractAddress, contractABI, signer);

            const owner = await currentContractInstance.owner();
            setIsAdmin(account.toLowerCase() === owner.toLowerCase());
            const state = await currentContractInstance.currentVotingState();
            setCurrentVotingState(Number(state));
            await fetchCandidates(currentContractInstance);
            await fetchVoterStatus(currentContractInstance, account);
            console.log("Data refreshed.");
        } catch (error) {
            console.error("Error refreshing data:", error);
        }
        setIsLoading(false);
      } else {
          console.log("Cannot refresh data: contract, account, or signer not available.");
      }
    }, [contract, account, signer, contractAddress, contractABI, fetchCandidates, fetchVoterStatus]); // Added signer, contractAddress, contractABI


    useEffect(() => {
        if (typeof window.ethereum === 'undefined') {
            console.warn("MetaMask (window.ethereum) is not installed or available.");
            return;
        }

        const handleAccountsChanged = (accounts) => {
            console.log("MetaMask event: accountsChanged", accounts);
            if (accounts.length > 0) {
                // Account has changed, or user selected an account after being prompted.
                // Call connectWallet to re-initialize with the new account.
                connectWallet(false); // Treat as a manual connection attempt
            } else {
                // MetaMask is locked or user has disconnected all accounts from the DApp.
                console.log("MetaMask: No accounts connected or wallet locked.");
                setAccount(null);
                setSigner(null);
                setContract(null);
                setIsAdmin(false);
                setCurrentVotingState(null);
                setCandidates([]);
                setVoterStatus({ isRegistered: false, hasVoted: false, votedCandidateId: 0 });
                // Optionally alert the user or update UI to reflect disconnection.
                // alert("Wallet disconnected or locked.");
            }
        };

        const handleChainChanged = (_chainId) => {
            console.log("MetaMask event: chainChanged. New Chain ID:", _chainId, "Reloading page.");
            window.location.reload();
        };

        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);

        // Attempt to auto-connect on initial load
        // This checks if the DApp was previously authorized and an account is available.
        console.log("Initial load: Attempting auto-connect...");
        connectWallet(true); // Pass true for auto-connect attempt

        // Cleanup function to remove listeners when the component unmounts
        return () => {
            if (window.ethereum.removeListener) { // Check if removeListener exists
                window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
                window.ethereum.removeListener('chainChanged', handleChainChanged);
            }
        };
    }, [connectWallet]); // `connectWallet` is the main dependency here.

    return (
        <Web3Context.Provider value={{
            account,
            // provider, // Not providing raw provider directly, signer is generally used
            signer,
            contract,
            isAdmin,
            currentVotingState,
            votingStateMap,
            isLoading,
            setIsLoading, // Allow components to set loading state if needed for their own async ops
            connectWallet, // Allow manual connection via button
            candidates,
            // fetchCandidates, // Not directly needed by components if data is in context
            voterStatus,
            // fetchVoterStatus, // Not directly needed by components
            refreshAllData      // Allow components to trigger a full data refresh
        }}>
            {children}
        </Web3Context.Provider>
    );
};