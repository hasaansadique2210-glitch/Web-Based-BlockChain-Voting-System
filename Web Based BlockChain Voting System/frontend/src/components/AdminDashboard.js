// frontend/src/components/AdminDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import styles from './Dashboard.module.css';

// Add registeredVotersList back to props
function AdminDashboard({ contract, account, registeredVotersList }) {
    const [candidateName, setCandidateName] = useState('');
    const [candidateParty, setCandidateParty] = useState('');
    const [candidates, setCandidates] = useState([]);
    const [results, setResults] = useState([]);
    const [winner, setWinner] = useState(null);
    const [votingStatus, setVotingStatus] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [onChainVoterAddresses, setOnChainVoterAddresses] = useState([]); // Stores only addresses from chain

    const fetchOnChainRegisteredVoters = useCallback(async () => {
        if (!contract) return;
        console.log("AdminDashboard: Fetching on-chain registered voters...");
        // setIsLoading(true); // Optional: more granular loading
        try {
            const filter = contract.filters.VoterRegistered();
            const events = await contract.queryFilter(filter, 0, 'latest');
            console.log("AdminDashboard: VoterRegistered events found:", events.length);

            const voterAddresses = events.map(event => event.args.voterAddress.toLowerCase());
            const uniqueVoterAddresses = [...new Set(voterAddresses)];
            setOnChainVoterAddresses(uniqueVoterAddresses); // Store just the unique addresses

            if (uniqueVoterAddresses.length > 0) {
                // Avoid overwriting other important messages
                if (!message || !message.toLowerCase().startsWith("error")) {
                     // setMessage("On-chain registered voters list updated.");
                }
            } else {
                if (!message || !message.toLowerCase().startsWith("error")) {
                    // setMessage("No voters registered on-chain yet.");
                }
            }
        } catch (error) {
            console.error("AdminDashboard: Error fetching on-chain registered voters:", error);
            setMessage(`Error fetching on-chain voters: ${error.message}`);
        }
        // setIsLoading(false);
    }, [contract, message]); // Added message to prevent overwriting if error

    // ... (fetchCandidates, fetchVotingStatus, fetchResultsAndWinner - no changes needed in their core logic)
    const fetchCandidates = useCallback(async () => {
        console.log("AdminDashboard: fetchCandidates called.");
        if (!contract) {
            console.log("AdminDashboard: fetchCandidates - No contract instance.");
            return;
        }
        try {
            const countFromContract = await contract.candidatesCount();
            const numericCount = Number(countFromContract);
            const fetchedCandidates = [];
            if (numericCount > 0) {
                for (let i = 1; i <= numericCount; i++) {
                    const cDetails = await contract.candidates(i);
                    fetchedCandidates.push({
                        id: Number(cDetails.id),
                        name: cDetails.name,
                        party: cDetails.partyName,
                        voteCount: Number(cDetails.voteCount)
                    });
                }
            }
            setCandidates(fetchedCandidates);
        } catch (error) {
            console.error("AdminDashboard: Error in fetchCandidates:", error);
            setMessage(`Error fetching candidates: ${error.message || error.data?.message || 'Unknown error'}`);
        }
    }, [contract]);

    const fetchVotingStatus = useCallback(async () => {
        console.log("AdminDashboard: fetchVotingStatus called.");
        if (!contract) {
            console.log("AdminDashboard: fetchVotingStatus - No contract instance.");
            return;
        }
        try {
            const status = await contract.votingOpen();
            console.log("AdminDashboard: Voting status from contract:", status);
            setVotingStatus(status);
        } catch (error) {
            console.error("AdminDashboard: Error in fetchVotingStatus:", error);
            setMessage(`Error fetching voting status: ${error.message || 'Unknown error'}`);
        }
    }, [contract]);

    const fetchResultsAndWinner = useCallback(async () => {
        if (!contract) return;
        setIsLoading(true);
        setMessage("Fetching results...");
        try {
            const count = await contract.candidatesCount();
            const fetchedResults = [];
            let maxVotes = -1;
            let currentWinner = null;

            for (let i = 1; i <= Number(count); i++) {
                const cDetails = await contract.candidates(i);
                const candidateData = {
                    id: Number(cDetails.id),
                    name: cDetails.name,
                    party: cDetails.partyName,
                    voteCount: Number(cDetails.voteCount)
                };
                fetchedResults.push(candidateData);
                if (candidateData.voteCount > maxVotes) {
                    maxVotes = candidateData.voteCount;
                    currentWinner = candidateData;
                } else if (candidateData.voteCount === maxVotes && maxVotes > 0) {
                    if (currentWinner && typeof currentWinner === 'object' && !Array.isArray(currentWinner)) {
                        currentWinner = [currentWinner, candidateData];
                    } else if (Array.isArray(currentWinner)) {
                        currentWinner.push(candidateData);
                    }
                }
            }
             if (maxVotes === 0 && fetchedResults.length > 0) {
                currentWinner = null;
            }

            setResults(fetchedResults.sort((a, b) => b.voteCount - a.voteCount));
            setWinner(currentWinner);
            setMessage(fetchedResults.length > 0 ? "Results fetched." : "No results to display or no votes cast.");
        } catch (error) {
            console.error("Error fetching results:", error);
            setMessage(`Error fetching results: ${error.data?.message || error.reason || error.message}`);
            setResults([]);
            setWinner(null);
        }
        setIsLoading(false);
    }, [contract]);

    useEffect(() => {
        if (contract) {
            // Set a general loading message or clear previous non-error messages
            if (!message || !message.toLowerCase().startsWith("error")) {
                 setMessage("Loading dashboard data...");
            }
            Promise.all([
                fetchCandidates(),
                fetchVotingStatus(),
                fetchOnChainRegisteredVoters()
            ]).then(() => {
                // Clear general loading message if no specific messages were set by fetches
                if (message === "Loading dashboard data...") {
                    setMessage("");
                }
            }).catch(err => {
                // This catch might not be strictly necessary if individual fetches handle their errors
                console.error("Error during initial data fetch:", err);
                if (!message || !message.toLowerCase().startsWith("error")) { // Don't overwrite specific errors
                    setMessage("Failed to load some dashboard data.");
                }
            });
        }
    }, [contract, fetchCandidates, fetchVotingStatus, fetchOnChainRegisteredVoters, message]); // Added message here to ensure it can clear itself

    // ... (handleAddCandidate, handleStartVoting, handleEndVoting, getMessageStyle remain the same)
    const handleAddCandidate = async (e) => {
        e.preventDefault();
        if (!contract || !candidateName.trim() || !candidateParty.trim()) {
            setMessage("Candidate Name and Party are required."); return;
        }
        setIsLoading(true); setMessage("Adding candidate...");
        try {
            const tx = await contract.addCandidate(candidateName, candidateParty);
            await tx.wait();
            setMessage(`Candidate "${candidateName}" (${candidateParty}) added successfully!`);
            setCandidateName(''); setCandidateParty('');
            fetchCandidates();
        } catch (error) {
            console.error("Error adding candidate:", error);
            setMessage(`Error adding candidate: ${error.data?.message || error.reason || error.message}`);
        }
        setIsLoading(false);
    };

    const handleStartVoting = async () => {
        if (!contract) return; setIsLoading(true); setMessage("Starting voting period...");
        try {
            const tx = await contract.startVoting();
            await tx.wait();
            setVotingStatus(true); setMessage("Voting period started successfully!");
        } catch (error) {
            console.error("Error starting voting:", error);
            let detailedErrorMessage = error.message;
            if (error.reason) detailedErrorMessage += ` Reason: ${error.reason}`;
            setMessage(`Error starting voting: ${detailedErrorMessage}`);
        }
        setIsLoading(false);
    };

    const handleEndVoting = async () => {
        if (!contract) return;
        setIsLoading(true); setMessage("Ending voting period...");
        try {
            const tx = await contract.endVoting();
            await tx.wait();
            setVotingStatus(false);
            setMessage("Voting period ended successfully!");
            fetchResultsAndWinner();
        } catch (error) {
            console.error("Error ending voting:", error);
            setMessage(`Error ending voting: ${error.data?.message || error.reason || error.message}`);
        }
        setIsLoading(false);
    };

    const getMessageStyle = () => {
        if (!message) return '';
        if (isLoading && message.toLowerCase().includes("ing") && !message.toLowerCase().startsWith('error')) return styles.messageLoading;
        if (message.toLowerCase().startsWith('error')) return styles.messageError;
        if (message.toLowerCase().includes("success") || message.toLowerCase().includes("updated") || message.toLowerCase().includes("fetched") || message.toLowerCase().includes("results are in")) return styles.messageSuccess;
        return '';
    };


    // --- Prepare combined voter data for display ---
    const displayVoters = onChainVoterAddresses.map(address => {
        const frontendData = registeredVotersList.find(
            v => v.walletAddress.toLowerCase() === address.toLowerCase()
        );
        return {
            walletAddress: address,
            
        };
    });


    return (
        <div className={styles.dashboardContainer}>
            <h2>Admin Dashboard</h2>
            {message && <p className={`${styles.message} ${getMessageStyle()}`}>{message}</p>}

            {/* Manage Voting Period Section ... */}
            <section className={styles.section}>
                <h3>Manage Voting Period</h3>
                {!votingStatus ? (
                    <button onClick={handleStartVoting} disabled={isLoading || votingStatus || candidates.length === 0} className={styles.button}>Start Voting</button>
                ) : (
                    <button onClick={handleEndVoting} disabled={isLoading || !votingStatus} className={styles.button}>End Voting</button>
                )}
                 {candidates.length === 0 && !votingStatus && <p style={{color: 'orange', fontSize: '0.9em'}}>Please add candidates before starting voting.</p>}
                <p>Current Status: <strong>{votingStatus ? "Voting OPEN" : "Voting CLOSED/NOT STARTED"}</strong></p>
            </section>

            {/* Add Candidate Section ... */}
             <section className={styles.section}>
                <h3>Add Candidate</h3>
                <form onSubmit={handleAddCandidate}>
                    <div className={styles.formGroup}>
                        <label htmlFor="candidateNameAdm">Candidate Name:</label>
                        <input id="candidateNameAdm" type="text" value={candidateName} onChange={(e) => setCandidateName(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                        <label htmlFor="candidatePartyAdm">Candidate Party:</label>
                        <input id="candidatePartyAdm" type="text" value={candidateParty} onChange={(e) => setCandidateParty(e.target.value)} required />
                    </div>
                    <button type="submit" disabled={isLoading} className={styles.button}>Add Candidate</button>
                </form>
            </section>

            {/* Current Candidates Section ... */}
            <section className={styles.section}>
                <h3>Current Candidates</h3>
                {candidates.length > 0 ? (
                    <ul className={styles.list}>
                        {candidates.map(c => (
                            <li key={c.id} className={styles.listItem}>{c.name} ({c.party}) - Votes: {c.voteCount}</li>
                        ))}
                    </ul>
                ) : <p>No candidates added yet.</p>}
                <button onClick={fetchCandidates} disabled={isLoading} className={styles.button}>Refresh Candidate List</button>
            </section>


            <section className={styles.section}>
                <h3>Registered Voters (On-Chain)</h3>
                {displayVoters.length > 0 ? (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Wallet Address</th>
                                
                            </tr>
                        </thead>
                        <tbody>
                        {displayVoters.map((voter, index) => ( // Iterate over displayVoters
                            <tr key={voter.walletAddress + index}> {/* Use a more unique key */}
                                <td>{voter.walletAddress}</td>
                                
                            </tr>
                        ))}
                        </tbody>
                    </table>
                ) : (
                    <p>No voters have registered on the blockchain yet (or events not fetched).</p>
                )}
                <button onClick={fetchOnChainRegisteredVoters} disabled={isLoading} className={styles.button}>
                    Refresh On-Chain Voters List
                </button>
            </section>

            {/* Voting Results Section (with winner display) ... */}
            <section className={styles.section}>
                <h3>Voting Results</h3>
                <button onClick={fetchResultsAndWinner} disabled={isLoading || votingStatus} className={styles.button}>
                    {votingStatus ? "View Results (End Voting First)" : "View/Refresh Results"}
                </button>

                {winner && !votingStatus && (
                    <div className={styles.winnerAnnouncement}>
                        <h4>🎉 Winner{Array.isArray(winner) && winner.length > 1 ? 's (Tie)' : ''}! 🎉</h4>
                        {Array.isArray(winner) ? (
                            winner.map(w => (
                                <p key={w.id} className={styles.winnerInfo}>
                                    <strong>{w.name}</strong> ({w.party}) with {w.voteCount} votes
                                </p>
                            ))
                        ) : winner.voteCount > 0 ? (
                            <p className={styles.winnerInfo}>
                                <strong>{winner.name}</strong> ({winner.party}) with {winner.voteCount} votes
                            </p>
                        ): (
                             <p className={styles.winnerInfo}>No votes were cast in this election.</p>
                        )}
                    </div>
                )}
                 {!winner && results.length > 0 && !votingStatus && (
                     <p className={styles.winnerInfo}>No winner could be determined (e.g., all candidates have 0 votes or no votes cast).</p>
                )}


                {results.length > 0 && !votingStatus ? (
                    <ul className={styles.list}>
                        {results.map(r => (
                            <li key={r.id} className={styles.listItem}><strong>{r.name} ({r.party})</strong>: {r.voteCount} votes</li>
                        ))}
                    </ul>
                ) : (
                    !votingStatus && !isLoading && <p>No results to display yet, or voting has not ended.</p>
                )}
                {votingStatus && <p>Voting is currently open. End voting to see final results.</p>}
            </section>
        </div>
    );
}
export default AdminDashboard;