# Blockchain Voting System DApp

This project is a decentralized voting application built on the Ethereum blockchain. It allows an administrator to manage an election by adding candidates, starting and stopping the voting period, and viewing results. Voters can self-register their wallets and cast a single vote for a candidate of their choice.

The application uses a smart contract written in Solidity for the backend logic and a React-based single-page application for the frontend user interface.

## Features

- **Admin Role:** A designated admin account has exclusive rights to manage the election.
- **Login System:** A simple username/password login for the admin role on the frontend.
- **Candidate Management:** Admin can add candidates with their name and political party.
- **Voter Registration:** Any non-admin user can register their wallet address once to become an eligible voter.
- **Voting Period Control:** Admin can start and end the voting period.
- **Secure Voting:** Voters can cast one vote, and their choice is recorded on the blockchain. Re-voting is prohibited.
- **Results Display:** Both admin and voters can view the final election results, including a winner announcement, after the voting period has ended.
- **Persistent Data:** Candidate lists and voter registration status are stored on the blockchain, ensuring data persists across sessions.

## Tech Stack

- **Blockchain:** Solidity, Ethereum
- **Development Environment:** Hardhat
- **Local Blockchain:** Ganache
- **Frontend Library:** React
- **Ethers.js:** For interacting with the Ethereum blockchain from the frontend.
- **Wallet:** MetaMask

## Prerequisites

Before you begin, ensure you have the following installed on your system:

1.  **Node.js and npm:** [Download Node.js](https://nodejs.org/) (LTS version recommended).
2.  **Ganache:** [Download Ganache](https://trufflesuite.com/ganache/) (A personal blockchain for Ethereum development).
3.  **MetaMask:** A browser extension wallet for interacting with the DApp. [Download MetaMask](https://metamask.io/).
4.  **A code editor:** Such as [VS Code](https://code.visualstudio.com/).
5.  **Git (Optional):** For version control. [Download Git](https://git-scm.com/downloads).

## Getting Started

Follow these steps to set up and run the project on a new system.

### Step 1: Initial Setup

1.  **Clone the Repository (if applicable):**
    ```bash
    git clone <your-repository-url>
    cd <your-project-directory>
    ```
    If you have the project as a ZIP file, extract it to a folder.

2.  **Install Backend Dependencies:**
    Navigate to the `backend` directory and install the necessary packages, including Hardhat.
    ```bash
    cd backend
    npm install
    ```

3.  **Install Frontend Dependencies:**
    Navigate to the `frontend` directory and install the necessary packages, including React.
    ```bash
    cd ../frontend
    npm install
    ```

### Step 2: Running the Local Blockchain (Ganache)

1.  **Start Ganache:** Open the Ganache application you installed.
2.  **Create a New Workspace:** For a clean start, create a new workspace. This will generate a fresh set of accounts, each funded with test ETH.
3.  **Copy Account Details:** From the accounts list in Ganache, choose one account to be your **Admin**.
    -   Copy its **PRIVATE KEY**.
    -   Copy its **PUBLIC ADDRESS**.
4.  **Import Accounts to MetaMask:**
    -   Open your MetaMask browser extension.
    -   Add your local Ganache network if you haven't already (RPC URL: `http://127.0.0.1:7545`, Chain ID: `1337` or `5777` - check Ganache settings).
    -   Import the **Admin account** using its private key.
    -   Import at least one other account from Ganache to act as a voter.

### Step 3: Deploying the Smart Contract

1.  **Configure Deployment Script:**
    -   Open the file `backend/simple_deploy.js` in your code editor.
    -   Find the `deployerPrivateKey` constant and replace its value with the **PRIVATE KEY** of your Admin account that you copied from Ganache.

2.  **Configure Frontend Admin Address:**
    -   Open the file `frontend/src/App.js` in your code editor.
    -   Find the `ADMIN_WALLET_ADDRESS` constant and replace its value with the **PUBLIC ADDRESS** of your Admin account from Ganache.

3.  **Run Deployment Process:**
    -   Open a terminal and navigate to the `backend` directory.
    -   **Clean previous builds (for a fresh start):**
        *(For PowerShell on Windows)*
        ```powershell
        Remove-Item -Recurse -Force artifacts; Remove-Item -Recurse -Force cache
        ```
        *(For CMD on Windows)*
        ```cmd
        rmdir /s /q artifacts && rmdir /s /q cache
        ```
        *(For Linux/macOS)*
        ```bash
        rm -rf artifacts cache
        ```
    -   **Compile the smart contract:**
        ```bash
        npx hardhat compile
        ```
    -   **Deploy the contract to your running Ganache instance:**
        ```bash
        node simple_deploy.js
        ```
        This script will deploy the contract and automatically update `frontend/src/contracts/Voting.json` with the new contract address and ABI.

### Step 4: Running the Frontend Application

1.  **Start the React App:**
    -   Open a **new terminal** (or use your existing one) and navigate to the `frontend` directory.
    -   Run the start command:
        ```bash
        npm start
        ```
    -   This will open the application in your default web browser, usually at `http://localhost:3000`.

### Step 5: Using the Application

1.  **Connect Wallet:** The first screen will prompt you to connect your MetaMask wallet. Click "Connect Wallet" and approve the connection in MetaMask.
2.  **Admin Login:** To access admin functionalities, select your designated **Admin account** in MetaMask, then log in using the username (`admin`) and password (`123` or your configured password).
3.  **Voter Registration and Voting:** To register and vote, switch to a **non-admin account** in MetaMask and navigate to the registration or voting pages.

---
This `README.md` is a comprehensive guide for anyone, including yourself or your friend, to set up and run the entire project from scratch on a new machine.# Blockchain Voting System DApp

This project is a decentralized voting application built on the Ethereum blockchain. It allows an administrator to manage an election by adding candidates, starting and stopping the voting period, and viewing results. Voters can self-register their wallets and cast a single vote for a candidate of their choice.

The application uses a smart contract written in Solidity for the backend logic and a React-based single-page application for the frontend user interface.

## Features

- **Admin Role:** A designated admin account has exclusive rights to manage the election.
- **Login System:** A simple username/password login for the admin role on the frontend.
- **Candidate Management:** Admin can add candidates with their name and political party.
- **Voter Registration:** Any non-admin user can register their wallet address once to become an eligible voter.
- **Voting Period Control:** Admin can start and end the voting period.
- **Secure Voting:** Voters can cast one vote, and their choice is recorded on the blockchain. Re-voting is prohibited.
- **Results Display:** Both admin and voters can view the final election results, including a winner announcement, after the voting period has ended.
- **Persistent Data:** Candidate lists and voter registration status are stored on the blockchain, ensuring data persists across sessions.

## Tech Stack

- **Blockchain:** Solidity, Ethereum
- **Development Environment:** Hardhat
- **Local Blockchain:** Ganache
- **Frontend Library:** React
- **Ethers.js:** For interacting with the Ethereum blockchain from the frontend.
- **Wallet:** MetaMask

## Prerequisites

Before you begin, ensure you have the following installed on your system:

1.  **Node.js and npm:** [Download Node.js](https://nodejs.org/) (LTS version recommended).
2.  **Ganache:** [Download Ganache](https://trufflesuite.com/ganache/) (A personal blockchain for Ethereum development).
3.  **MetaMask:** A browser extension wallet for interacting with the DApp. [Download MetaMask](https://metamask.io/).
4.  **A code editor:** Such as [VS Code](https://code.visualstudio.com/).
5.  **Git (Optional):** For version control. [Download Git](https://git-scm.com/downloads).

## Getting Started

Follow these steps to set up and run the project on a new system.

### Step 1: Initial Setup

1.  **Clone the Repository (if applicable):**
    ```bash
    git clone <your-repository-url>
    cd <your-project-directory>
    ```
    If you have the project as a ZIP file, extract it to a folder.

2.  **Install Backend Dependencies:**
    Navigate to the `backend` directory and install the necessary packages, including Hardhat.
    ```bash
    cd backend
    npm install
    ```

3.  **Install Frontend Dependencies:**
    Navigate to the `frontend` directory and install the necessary packages, including React.
    ```bash
    cd ../frontend
    npm install
    ```

### Step 2: Running the Local Blockchain (Ganache)

1.  **Start Ganache:** Open the Ganache application you installed.
2.  **Create a New Workspace:** For a clean start, create a new workspace. This will generate a fresh set of accounts, each funded with test ETH.
3.  **Copy Account Details:** From the accounts list in Ganache, choose one account to be your **Admin**.
    -   Copy its **PRIVATE KEY**.
    -   Copy its **PUBLIC ADDRESS**.
4.  **Import Accounts to MetaMask:**
    -   Open your MetaMask browser extension.
    -   Add your local Ganache network if you haven't already (RPC URL: `http://127.0.0.1:7545`, Chain ID: `1337` or `5777` - check Ganache settings).
    -   Import the **Admin account** using its private key.
    -   Import at least one other account from Ganache to act as a voter.

### Step 3: Deploying the Smart Contract

1.  **Configure Deployment Script:**
    -   Open the file `backend/simple_deploy.js` in your code editor.
    -   Find the `deployerPrivateKey` constant and replace its value with the **PRIVATE KEY** of your Admin account that you copied from Ganache.

2.  **Configure Frontend Admin Address:**
    -   Open the file `frontend/src/App.js` in your code editor.
    -   Find the `ADMIN_WALLET_ADDRESS` constant and replace its value with the **PUBLIC ADDRESS** of your Admin account from Ganache.

3.  **Run Deployment Process:**
    -   Open a terminal and navigate to the `backend` directory.
    -   **Clean previous builds (for a fresh start):**
        *(For PowerShell on Windows)*
        ```powershell
        Remove-Item -Recurse -Force artifacts; Remove-Item -Recurse -Force cache
        ```
        *(For CMD on Windows)*
        ```cmd
        rmdir /s /q artifacts && rmdir /s /q cache
        ```
        *(For Linux/macOS)*
        ```bash
        rm -rf artifacts cache
        ```
    -   **Compile the smart contract:**
        ```bash
        npx hardhat compile
        ```
    -   **Deploy the contract to your running Ganache instance:**
        ```bash
        node simple_deploy.js
        ```
        This script will deploy the contract and automatically update `frontend/src/contracts/Voting.json` with the new contract address and ABI.

### Step 4: Running the Frontend Application

1.  **Start the React App:**
    -   Open a **new terminal** (or use your existing one) and navigate to the `frontend` directory.
    -   Run the start command:
        ```bash
        npm start
        ```
    -   This will open the application in your default web browser, usually at `http://localhost:3000`.

### Step 5: Using the Application

1.  **Connect Wallet:** The first screen will prompt you to connect your MetaMask wallet. Click "Connect Wallet" and approve the connection in MetaMask.
2.  **Admin Login:** To access admin functionalities, select your designated **Admin account** in MetaMask, then log in using the username (`admin`) and password (`123` or your configured password).
3.  **Voter Registration and Voting:** To register and vote, switch to a **non-admin account** in MetaMask and navigate to the registration or voting pages.

---
This `README.md` is a comprehensive guide for anyone, including yourself or your friend, to set up and run the entire project from scratch on a new machine.