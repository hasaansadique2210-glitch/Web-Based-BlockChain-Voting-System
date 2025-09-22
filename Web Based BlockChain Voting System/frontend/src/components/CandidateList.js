// frontend/src/components/CandidateList.js
import React, { useContext } from 'react';
import { Web3Context } from '../contexts/Web3Context';

function CandidateList() {
    const { candidates } = useContext(Web3Context);

    if (candidates.length === 0) {
        return <p className="section">No candidates added yet.</p>;
    }

    return (
        <div className="candidate-list section">
            <h2>Candidates</h2>
            <ul>
                {candidates.map((candidate) => (
                    <li key={candidate.id}>
                        ID: {candidate.id}, Name: {candidate.name}, Votes: {candidate.voteCount}
                    </li>
                ))}
            </ul>
        </div>
    );
}
export default CandidateList;