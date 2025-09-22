// frontend/src/components/VotingPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './VotingPage.module.css'; // Assuming you have this from previous styling

function VotingPage({ contract, account }) {
    const [candidates, setCandidates] = useState([]);
    const [selectedCandidateId, setSelectedCandidateId] = useState('');
    const [hasVotedOnChain, setHasVotedOnChain] = useState(false);
    const [votingOpen, setVotingOpen] = useState(true); // Assume open initially until checked
    const [isLoading, setIsLoading] = useState(true);
    const [message, setMessage] = useState('Loading voting information...');
    const [results, setResults] = useState([]);
    const [winner, setWinner] = useState(null);
    const navigate = useNavigate();

    const fetchResultsAndWinner = useCallback(async () => {
        if (!contract) return;
        console.log("VotingPage: Fetching results and winner...");
        setIsLoading(true);
        setMessage("Fetching election results...");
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
                    // Handle ties - for now, just mark as "Tie" or list multiple
                    if (currentWinner && typeof currentWinner === 'object') {
                        currentWinner = [currentWinner, candidateData]; // Make it an array of winners
                    } else if (Array.isArray(currentWinner)) {
                        currentWinner.push(candidateData);
                    } else { // If maxVotes is 0, no winner yet
                        currentWinner = null;
                    }
                }
            }
            // If maxVotes is 0, it means no votes were cast or all candidates have 0 votes.
            if (maxVotes === 0 && fetchedResults.length > 0) {
                currentWinner = null; // No winner if no votes
            }


            setResults(fetchedResults.sort((a, b) => b.voteCount - a.voteCount));
            setWinner(currentWinner);
            setMessage(fetchedResults.length > 0 ? "Election results are in!" : "No results to display.");

        } catch (error) {
            console.error("VotingPage: Error fetching results:", error);
            setMessage(`Error fetching results: ${error.data?.message || error.reason || error.message}`);
            setResults([]);
            setWinner(null);
        }
        setIsLoading(false);
    }, [contract]);


    const fetchInitialData = useCallback(async () => {
        if (!contract || !account) {
            setIsLoading(false);
            setMessage("Contract or account not available.");
            return;
        }
        setIsLoading(true);
        setMessage("Loading voting information...");
        try {
            const isOpen = await contract.votingOpen();
            setVotingOpen(isOpen);

            const voterStatus = await contract.getVoterStatus(account);
            setHasVotedOnChain(voterStatus[1]); // hasVoted

            if (!isOpen) {
                // If voting is closed, fetch results directly
                setMessage("Voting period is closed. Fetching results...");
                await fetchResultsAndWinner(); // Await so message updates after results
                setIsLoading(false); // Already handled in fetchResultsAndWinner
                return;
            }


            if (voterStatus[1]) { // If hasVoted
                setMessage("You have already cast your vote.");
                setCandidates([]);
                setIsLoading(false);
                return;
            }

            // If voting is open and user hasn't voted, fetch candidates
            const count = await contract.candidatesCount();
            const fetchedCandidates = [];
            for (let i = 1; i <= Number(count); i++) {
                const cDetails = await contract.candidates(i);
                fetchedCandidates.push({
                    id: Number(cDetails.id),
                    name: cDetails.name,
                    party: cDetails.partyName,
                });
            }
            setCandidates(fetchedCandidates);
            if (fetchedCandidates.length === 0 && isOpen && !voterStatus[1]) {
                setMessage("No candidates available for voting yet.");
            } else if (isOpen && !voterStatus[1]) {
                 setMessage("");
            }

        } catch (error) {
            console.error("VotingPage: Error fetching initial data:", error);
            setMessage(`Error loading page: ${error.data?.message || error.reason || error.message}`);
        }
        setIsLoading(false);
    }, [contract, account, fetchResultsAndWinner]);


    useEffect(() => {
        if (!account) {
            navigate('/login', { state: { message: "Please connect your wallet to access the voting page." } });
            return;
        }
        if (contract) {
            fetchInitialData();

            // Optional: Listen for VotingStatusChanged event to auto-refresh results
            // const handleVotingEnded = (isOpen) => {
            // if (!isOpen) { // If event says voting is now closed
            // fetchResultsAndWinner();
            // setVotingOpen(false);
            // }
            // };
            // contract.on("VotingStatusChanged", handleVotingEnded);
            // return () => {
            // if (contract.off) contract.off("VotingStatusChanged", handleVotingEnded);
            // };
        }
    }, [contract, account, navigate, fetchInitialData]);


    const handleVote = async (e) => {
        e.preventDefault();
        if (!contract || !selectedCandidateId || hasVotedOnChain || !votingOpen) {
            // ... (error messages as before)
            return;
        }
        setIsLoading(true);
        setMessage("Casting your vote...");
        try {
            const tx = await contract.vote(parseInt(selectedCandidateId));
            await tx.wait();
            setHasVotedOnChain(true);
            setMessage("Your vote has been successfully cast!");
        } catch (error) {
            console.error("Error casting vote:", error);
            setMessage(`Error casting vote: ${error.data?.message || error.reason || error.message}`);
        }
        setIsLoading(false);
    };

    // --- Styling for message types (can be moved to CSS module if preferred) ---
    const getMessageStyle = () => {
      if (!message) return '';
      if (isLoading && message.toLowerCase().includes("ing")) return styles.messageLoading;
      if (message.toLowerCase().startsWith('error')) return styles.messageError;
      if (message.toLowerCase().includes("success") || message.toLowerCase().includes("thank you") || message.toLowerCase().includes("results are in")) return styles.messageSuccess;
      return '';
    };


    // --- Render logic ---
    if (!account) {
        return <p className={`${styles.message} ${styles.messageLoading}`}>Connecting to wallet...</p>;
    }

    if (isLoading) {
        return <p className={`${styles.message} ${styles.messageLoading}`}>{message || "Loading..."}</p>;
    }

    // --- Section to display results if voting is closed ---
    if (!votingOpen) {
        return (
            <div className={styles.votingContainer}>
                <h2>Election Results</h2>
                {message && <p className={`${styles.message} ${getMessageStyle()}`}>{message}</p>}

                {winner && (
                    <div className={styles.winnerAnnouncement}>
                        <h3>🎉 Winner{Array.isArray(winner) && winner.length > 1 ? 's (Tie)' : ''}! 🎉</h3>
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
                        ) : (
                            <p className={styles.winnerInfo}>No votes were cast in this election.</p>
                        )}
                    </div>
                )}
                {!winner && results.length > 0 && (
                     <p className={styles.winnerInfo}>No winner could be determined (e.g., all candidates have 0 votes).</p>
                )}


                {results.length > 0 ? (
                    <div className={styles.resultsList}>
                        <h4>Full Results:</h4>
                        <ul>
                            {results.map(candidate => (
                                <li key={candidate.id} className={styles.resultItem}>
                                    {candidate.name} ({candidate.party}): <strong>{candidate.voteCount} votes</strong>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    !isLoading && <p>No results available.</p>
                )}
                 <button onClick={fetchInitialData} className={styles.refreshButton}>Refresh Results</button>
            </div>
        );
    }

    // --- Section to display if user has already voted ---
    if (hasVotedOnChain) {
        return (
            <div className={styles.votingContainer}>
                <h2>Voting Page</h2>
                <p className={`${styles.statusMessage} ${styles.statusSuccess}`}>{message || "Thank you! You have successfully cast your vote."}</p>
                <p className={styles.infoText}>Voting is still open. Results will be shown here after the voting period ends.</p>
            </div>
        );
    }

    // --- Section for active voting ---
    return (
        <div className={styles.votingContainer}>
            <h2>Vote for Your Candidate</h2>
            {message && !message.toLowerCase().includes("loading") && <p className={`${styles.message} ${getMessageStyle()}`}>{message}</p>}

            <form onSubmit={handleVote}>
                <h3>Candidates:</h3>
                {candidates.length > 0 ? (
                    <div className={styles.candidateList}>
                        {candidates.map(candidate => (
                            <div key={candidate.id} className={styles.candidateItem}>
                                <input
                                    id={`candidate-${candidate.id}`}
                                    type="radio"
                                    name="candidate"
                                    value={candidate.id}
                                    checked={selectedCandidateId === String(candidate.id)}
                                    onChange={(e) => setSelectedCandidateId(e.target.value)}
                                    disabled={isLoading || hasVotedOnChain || !votingOpen}
                                />
                                <label htmlFor={`candidate-${candidate.id}`}>
                                    {candidate.name}
                                    <span className={styles.candidateParty}>({candidate.party})</span>
                                </label>
                            </div>
                        ))}
                    </div>
                ) : (
                     <p>No candidates currently available for voting.</p>
                )}

                <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isLoading || hasVotedOnChain || !votingOpen || !selectedCandidateId || candidates.length === 0}
                >
                    {isLoading ? "Casting Vote..." : "Cast Vote"}
                </button>
            </form>
        </div>
    );
}

export default VotingPage;