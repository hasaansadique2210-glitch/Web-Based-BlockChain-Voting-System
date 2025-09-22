// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

// import "hardhat/console.sol"; // Keep commented for now

contract VotingSystem {
    address public admin;
    // ... (other state variables like testFlag if you still have it, candidates, voters, etc.)
    struct Candidate {
        uint id;
        string name;
        string partyName;
        uint voteCount;
    }

    struct Voter {
        bool isRegistered;
        bool hasVoted;
        uint votedForCandidateId;
    }

    mapping(uint => Candidate) public candidates;
    uint public candidatesCount;
    mapping(address => Voter) public voters;
    bool public votingOpen;
    bool public testFlag = false;


    // --- Events ---
    event SelfRegisterAttempt(address indexed sender, address contractAdmin, bool isSenderAdmin, bool isSenderAlreadyRegistered); // NEW DEBUG EVENT
    // ... (other events: CandidateAdded, VoterRegistered, Voted, VotingStatusChanged, AdminChanged)
    event CandidateAdded(uint indexed id, string name, string partyName);
    event VoterRegistered(address indexed voterAddress);
    event Voted(address indexed voterAddress, uint indexed candidateId);
    event VotingStatusChanged(bool isOpen);
    event AdminChanged(address indexed newAdmin);


    modifier onlyAdmin() {
        require(msg.sender == admin, "VotingSystem: Caller is not the admin");
        _;
    }

    constructor() {
        admin = msg.sender;
        emit AdminChanged(admin);
    }

    function setTestFlag() public { // Keep this for testing basic writes
        testFlag = !testFlag;
    }

    // ... (changeAdmin, addCandidate, registerVoterByAdmin, startVoting, endVoting - keep as they are)
    function changeAdmin(address _newAdmin) public onlyAdmin {
        require(_newAdmin != address(0), "VotingSystem: New admin cannot be the zero address");
        admin = _newAdmin;
        emit AdminChanged(_newAdmin);
    }

    function addCandidate(string memory _name, string memory _partyName) public onlyAdmin {
        require(bytes(_name).length > 0, "VotingSystem: Candidate name cannot be empty");
        require(bytes(_partyName).length > 0, "VotingSystem: Party name cannot be empty");
        require(!votingOpen, "VotingSystem: Cannot add candidates while voting is open");

        candidatesCount++;
        candidates[candidatesCount] = Candidate(candidatesCount, _name, _partyName, 0);
        emit CandidateAdded(candidatesCount, _name, _partyName);
    }

    function registerVoterByAdmin(address _voterAddress) public onlyAdmin {
        require(_voterAddress != address(0), "VotingSystem: Voter address cannot be the zero address");
        require(!voters[_voterAddress].isRegistered, "VotingSystem: Voter already registered by admin or self");

        voters[_voterAddress].isRegistered = true;
        emit VoterRegistered(_voterAddress);
    }

    function startVoting() public onlyAdmin {
        require(candidatesCount > 0, "VotingSystem: Add candidates before starting voting");
        require(!votingOpen, "VotingSystem: Voting is already open");

        votingOpen = true;
        emit VotingStatusChanged(true);
    }

    function endVoting() public onlyAdmin {
        require(votingOpen, "VotingSystem: Voting is not currently open");

        votingOpen = false;
        emit VotingStatusChanged(false);
    }


    function selfRegisterVoter() public {
        // Emit an event with the conditions *before* the require statements
        emit SelfRegisterAttempt(msg.sender, admin, msg.sender == admin, voters[msg.sender].isRegistered);

        require(msg.sender != admin); // No revert string
        require(!voters[msg.sender].isRegistered); // No revert string

        voters[msg.sender].isRegistered = true;
        emit VoterRegistered(msg.sender);
    }

    // ... (vote, getCandidate, getVoterStatus, getAllCandidateIds - keep as they are)
    function vote(uint _candidateId) public {
        require(votingOpen, "VotingSystem: Voting is not open");
        require(voters[msg.sender].isRegistered, "VotingSystem: You are not registered to vote");
        require(!voters[msg.sender].hasVoted, "VotingSystem: You have already voted");
        require(_candidateId > 0 && _candidateId <= candidatesCount, "VotingSystem: Invalid candidate ID");

        voters[msg.sender].hasVoted = true;
        voters[msg.sender].votedForCandidateId = _candidateId;
        candidates[_candidateId].voteCount++;

        emit Voted(msg.sender, _candidateId);
    }

    function getCandidate(uint _candidateId) public view returns (uint, string memory, string memory, uint) {
        require(_candidateId > 0 && _candidateId <= candidatesCount, "VotingSystem: Invalid candidate ID");
        Candidate storage c = candidates[_candidateId];
        return (c.id, c.name, c.partyName, c.voteCount);
    }

    function getVoterStatus(address _voterAddress) public view returns (bool, bool, uint) {
        Voter storage v = voters[_voterAddress];
        return (v.isRegistered, v.hasVoted, v.votedForCandidateId);
    }

    function getAllCandidateIds() public view returns (uint[] memory) {
        uint[] memory ids = new uint[](candidatesCount);
        for (uint i = 0; i < candidatesCount; i++) {
            ids[i] = i + 1;
        }
        return ids;
    }
}