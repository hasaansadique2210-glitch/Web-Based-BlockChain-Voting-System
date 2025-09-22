// frontend/src/components/Results.js
import React, { useState, useContext, useEffect } from 'react'; // Added useEffect
import { Web3Context } from '../contexts/Web3Context';

function Results() {
    const { contract, currentVotingState, isLoading, setIsLoading, candidates } = useContext(Web3Context); // Added candidates
    const [winnerInfo, setWinnerInfo] = useState(null);
    const [showResultsButton, setShowResultsButton] = useState(false);

    // Effect to decide if show results button should be visible
    useEffect(() => {
        if (contract && currentVotingState === 2) { // VotingState.Ended
            setShowResultsButton(true);
        } else {
            setShowResultsButton(false);
            setWinnerInfo(null); // Clear winner info if voting not ended
        }
    }, [contract, currentVotingState]);


    const handleShowWinner = async () => {
        if (!contract) {
            alert("Contract not available.");
            return;
        }
        if (currentVotingState !== 2) { // Not Ended
            alert("Voting has not ended yet.");
            return;
        }

        setIsLoading(true);
        try {
            console.log("Results.js: Calling contract.getWinner()...");
            const winnerData = await contract.getWinner(); // This returns a tuple/array
            console.log("Results.js: Raw winner data from contract:", winnerData);

            // winnerData is likely [BigInt_ID, string_Name, BigInt_VoteCount]
            setWinnerInfo({
                id: Number(winnerData[0]),    // Convert BigInt to Number
                name: winnerData[1],
                votes: Number(winnerData[2])  // Convert BigInt to Number
            });
            console.log("Results.js: Processed winnerInfo state:", {
                id: Number(winnerData[0]),
                name: winnerData[1],
                votes: Number(winnerData[2])
            });

        } catch (error) {
            console.error("Error fetching winner:", error);
            alert("Error fetching winner: " + (error.reason || error.message));
            setWinnerInfo(null); // Clear winner info on error
        }
        setIsLoading(false);
    };

    return (
        <div className="results-section section">
            <h2>Voting Results & Winner</h2>

            {/* Display all candidates and their votes if voting has ended */}
            {currentVotingState === 2 && candidates.length > 0 && (
                <div>
                    <h4>Final Vote Counts:</h4>
                    <ul>
                        {candidates.map(candidate => (
                            <li key={candidate.id}>
                                {candidate.name} (ID: {candidate.id}): {candidate.voteCount} votes
                            </li>
                        ))}
                    </ul>
                    <hr style={{margin: '10px 0'}} />
                </div>
            )}


            {showResultsButton && (
                <button onClick={handleShowWinner} disabled={isLoading}>
                    {isLoading ? "Fetching..." : "Show Winner"}
                </button>
            )}

            {winnerInfo && currentVotingState === 2 && (
                <div>
                    <h3>🏆 Winner: {winnerInfo.name} (ID: {winnerInfo.id}) with {winnerInfo.votes} votes! 🥳</h3>
                </div>
            )}

            {currentVotingState !== 2 && (
                <p>Results and winner will be available after voting ends.</p>
            )}
            {currentVotingState === 2 && candidates.length === 0 && (
                 <p>Voting has ended, but no candidates were found to determine a winner.</p>
            )}
        </div>
    );
}

export default Results;