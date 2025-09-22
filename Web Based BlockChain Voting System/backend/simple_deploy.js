// final-year-voting-dapp/backend/simple_deploy.js
const ethers = require("ethers");
const fs = require("fs"); // Node.js file system module
const path = require("path"); // Node.js path module

// --- Configuration ---
// 1. Private Key of the deploying account from YOUR Ganache instance
const deployerPrivateKey = "0x81b71efd9733cd13160da18e403ba3e22c8a3c36ecc3e49d7c192fdaa67707e6"; // <<< REPLACE THIS!
// 2. Ganache RPC URL
const ganacheRpcUrl = "http://127.0.0.1:7545"; // Default Ganache RPC URL
// 3. Contract Name (Must match the name in your .sol file and the artifact JSON file)
const CONTRACT_NAME_IN_SOL_FILE = "VotingSystem"; // This is the actual name of your contract in VotingSystem.sol
const OUTPUT_JSON_FILENAME_FOR_FRONTEND = "Voting.json"; // The name your frontend expects
// --- End of Configuration ---

async function main() {
    console.log("Starting deployment script...");

    if (!deployerPrivateKey || deployerPrivateKey.startsWith("YOUR_") || deployerPrivateKey.length !== 66) {
        console.error("ERROR: Please provide a valid Ganache Private Key for 'deployerPrivateKey'");
        process.exitCode = 1;
        return;
    }

    let contractArtifact;
    try {
        const artifactPath = path.join(__dirname, "artifacts", "contracts", `${CONTRACT_NAME_IN_SOL_FILE}.sol`, `${CONTRACT_NAME_IN_SOL_FILE}.json`);
        console.log(`Attempting to load contract artifact from: ${artifactPath}`);
        const artifactFile = fs.readFileSync(artifactPath, "utf8");
        contractArtifact = JSON.parse(artifactFile);
    } catch (error) {
        console.error(`ERROR: Could not load contract artifact for "${CONTRACT_NAME_IN_SOL_FILE}".`);
        console.error("Details:", error.message);
        console.error("Ensure you have compiled your contracts (e.g., 'npx hardhat compile').");
        process.exitCode = 1;
        return;
    }

    const abi = contractArtifact.abi;
    const bytecode = contractArtifact.bytecode;

    if (!abi || abi.length === 0) {
        console.error("ERROR: ABI is missing or empty.");
        process.exitCode = 1;
        return;
    }
    if (!bytecode || bytecode === "0x") {
        console.error("ERROR: Bytecode is missing or empty.");
        process.exitCode = 1;
        return;
    }
    console.log(`Successfully loaded ABI and bytecode for "${CONTRACT_NAME_IN_SOL_FILE}".`);

    const provider = new ethers.JsonRpcProvider(ganacheRpcUrl);
    try {
        await provider.getBlockNumber();
        console.log(`Connected to Ethereum node at ${ganacheRpcUrl}`);
    } catch (error) {
        console.error(`ERROR: Could not connect to Ethereum node at ${ganacheRpcUrl}. Is Ganache running?`);
        process.exitCode = 1;
        return;
    }

    const wallet = new ethers.Wallet(deployerPrivateKey, provider);
    console.log("Deploying contracts with the account:", wallet.address);

    const ContractFactory = new ethers.ContractFactory(abi, bytecode, wallet);
    console.log(`ContractFactory for "${CONTRACT_NAME_IN_SOL_FILE}" created. Deploying, please wait...`);

    let deployedContract;
    try {
        deployedContract = await ContractFactory.deploy();
        const deployTransactionResponse = deployedContract.deploymentTransaction();
        if (!deployTransactionResponse) {
            throw new Error("Deployment transaction response is null.");
        }
        await deployTransactionResponse.wait(1);
        console.log("Contract deployment transaction mined!");
    } catch (error) {
        console.error(`ERROR: Contract deployment failed for "${CONTRACT_NAME_IN_SOL_FILE}".`);
        console.error("Details:", error.message);
        process.exitCode = 1;
        return;
    }

    const contractAddress = await deployedContract.getAddress();
    console.log(`"${CONTRACT_NAME_IN_SOL_FILE}" contract deployed to address: ${contractAddress}`);

    try {
        const contractsDir = path.join(__dirname, "..", "frontend", "src", "contracts");
        if (!fs.existsSync(contractsDir)) {
            fs.mkdirSync(contractsDir, { recursive: true });
        }

        const outputArtifactData = {
            address: contractAddress,
            abi: abi,
        };
        const outputFilePath = path.join(contractsDir, OUTPUT_JSON_FILENAME_FOR_FRONTEND);

        fs.writeFileSync(outputFilePath, JSON.stringify(outputArtifactData, null, 2));
        console.log(`Successfully saved details of "${CONTRACT_NAME_IN_SOL_FILE}" to: ${outputFilePath}`);
    } catch (e) {
        console.error(`ERROR writing contract info to frontend: ${e.message}`);
        console.log("MANUALLY UPDATE frontend/src/contracts/", OUTPUT_JSON_FILENAME_FOR_FRONTEND, "with Address:", contractAddress);
    }
}

main()
    .then(() => console.log("\nDeployment script finished successfully."))
    .catch((error) => {
        console.error("\nAn error occurred running the deployment script:", error);
        process.exitCode = 1;
    });