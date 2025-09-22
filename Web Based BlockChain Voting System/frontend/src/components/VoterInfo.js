// frontend/src/components/VoterInfo.js
import React, { useContext } from 'react';
import { Web3Context } from '../contexts/Web3Context';

function VoterInfo() {
    const { voterStatus, account } = useContext(Web3Context);

    if (!account) return null; // Don't show if not connected

    return (
        <div className="voter-info section">
            <h3>Your Voter Status</h3>
            <p>Registered: {voterStatus.isRegistered ? "Yes" : "No"}</p>
            <p>Has Voted: {voterStatus.hasVoted ? "Yes" : "No"}</p>
            {voterStatus.hasVoted && <p>You Voted for Candidate ID: {voterStatus.votedCandidateId}</p>}
        </div>
    );
}
export default VoterInfo;