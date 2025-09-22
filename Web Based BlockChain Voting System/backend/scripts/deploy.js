// backend/scripts/deploy.js
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("--- SCRIPT EXECUTION STARTED ---");

  try {
    console.log("Attempting to get signers...");
    const [deployer] = await ethers.getSigners();
    console.log("Successfully got signers. Deployer:", deployer.address);

    console.log("Attempting to get ContractFactory for 'Voting'...");
    const VotingFactory = await ethers.getContractFactory("Voting");
    console.log("Successfully got ContractFactory.");

    console.log("Attempting to deploy 'Voting' contract...");
    const votingContract = await VotingFactory.deploy();
    console.log("Contract deployment transaction sent. Waiting for confirmation...");

    // Explicitly wait for deployment to be mined, though deploy() often does this.
    // Using .deployed() was common in older versions, getAddress() is now preferred
    // after deploy() resolves.
    // await votingContract.deployed(); 
    // console.log("votingContract.deployed() resolved.");

    const contractAddress = await votingContract.getAddress();
    console.log("Voting contract deployed to address:", contractAddress);

    // --- File System Operations ---
    console.log("Attempting to save ABI and address to frontend...");

    const contractsDir = path.join(__dirname, "..", "..", "frontend", "src", "contracts");
    console.log("Target contracts directory for frontend:", contractsDir);

    if (!fs.existsSync(contractsDir)) {
      console.log("Frontend contracts directory does not exist. Creating it...");
      fs.mkdirSync(contractsDir, { recursive: true });
      console.log("Frontend contracts directory created.");
    } else {
      console.log("Frontend contracts directory already exists.");
    }

    // Ensure artifacts are available. This requires the contract to be compiled.
    console.log("Reading artifact for 'Voting'...");
    const VotingArtifact = artifacts.readArtifactSync("Voting"); // Hardhat's global 'artifacts' object
    console.log("Successfully read artifact.");

    const artifactData = {
      address: contractAddress,
      abi: VotingArtifact.abi,
    };

    const filePath = path.join(contractsDir, "Voting.json");
    console.log("Writing Voting.json to:", filePath);
    fs.writeFileSync(filePath, JSON.stringify(artifactData, null, 2));
    console.log("--- Successfully saved contract address and ABI to frontend/src/contracts/Voting.json ---");

  } catch (error) {
    console.error("--- ERROR DURING DEPLOYMENT SCRIPT ---");
    console.error(error);
    process.exitCode = 1; // Replaces process.exit(1) for better Hardhat integration
    return; // Exit main function on error
  }

  console.log("--- SCRIPT EXECUTION FINISHED SUCCESSFULLY ---");
}

main().catch((error) => {
  // This catch is for unhandled promise rejections from main, though the try/catch inside main should handle most.
  console.error("--- UNHANDLED ERROR IN MAIN PROMISE CHAIN ---");
  console.error(error);
  process.exitCode = 1;
});