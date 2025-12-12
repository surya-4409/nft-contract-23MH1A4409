# NftCollection — ERC-721 NFT Smart Contract (Hardhat + Automated Tests + Docker)

This project implements a complete ERC-721 non-fungible token (NFT) smart contract with automated tests, security validations, and a Dockerized environment for reproducible execution. It is designed to demonstrate correct NFT architecture, reliability, maintainability, and full feature coverage according to industry standards.

---

## 1. Overview

The objective of this project is to build a secure and standards-compliant NFT collection that supports safe minting, token metadata handling, transferable ownership, and event-driven state tracking. The project includes:

* ERC-721 smart contract
* Owner-restricted minting
* Max supply enforcement
* Pausing mechanism
* Burn functionality
* Per-token metadata URIs
* Automated test suite
* Docker environment for consistent execution

This documentation explains the architecture, concepts, implementation strategy, and execution steps for the entire project.

---

## 2. Features

### Smart Contract Features

* ERC-721 standard implementation
* Owner-only minting access
* Maximum collection size limit
* Unique token IDs with strict validation
* Per-token URI storage plus base URI fallback
* Minting pause and unpause controls
* Burning of tokens by owner or approved operator
* Balance and ownership accurately maintained
* Event emissions for transfers, approvals, operators

### Reliability & Security

* Revert protection for invalid operations
* Prevention of double-minting
* Input validation on all calls
* No partial state updates
* Follows OpenZeppelin security patterns

### Developer Features

* Complete test coverage
* Docker containerization
* Modular, readable folder structure
* Ethers v6 compatible test suite

---

## 3. Project Structure

```
project-root/
│
├── contracts/
│   └── NftCollection.sol
│
├── test/
│   └── NftCollection.test.js
│
├── hardhat.config.js
├── package.json
├── Dockerfile
├── .dockerignore
└── README.md
```

---

## 4. Contract Architecture

### Inheritance Model

The contract inherits from:

| Contract           | Purpose                               |
| ------------------ | ------------------------------------- |
| `ERC721`           | Implements core NFT logic             |
| `ERC721URIStorage` | Adds per-token metadata storage       |
| `Ownable`          | Grants ownership-based access control |

### Core State Variables

* `maxSupply`: Immutable maximum number of tokens
* `totalSupply`: Tracks how many NFTs exist
* `_baseTokenURI`: Default metadata prefix
* `mintPaused`: Controls minting availability

### Supported Operations

* **safeMint()** — Only owner can mint; validates tokenId range and existence
* **pauseMinting() / unpauseMinting()** — Administrative flow control
* **burn()** — Owner or approved operator can destroy tokens
* **tokenURI()** — Returns stored URI or base URI concatenated with tokenId
* **supportsInterface()** — Multi-inheritance override
* **_burn() override** — Updates totalSupply accordingly

---

## 5. Automated Testing

The test suite validates all major and edge-case behaviors:

### Functional Tests

* Initial configuration correctness
* Minting by owner
* Token balance and ownership updates
* Transfer behavior
* Approval and operator approval logic
* tokenURI correctness for stored and fallback URIs
* Burn logic updates supply and ownership
* Pausing behavior prevents minting

### Error & Revert Tests

* Unauthorized mint attempts
* Double mint attempts
* Invalid tokenId transfers
* Minting to zero address
* Burning or transferring invalid tokens

### Gas Usage Check

One test asserts upper gas limits for mint + transfer operations.

### Tooling

* Hardhat test runner
* Mocha + Chai
* Ethers.js v6
* Hardhat toolbox matchers

---

## 6. Running the Project Locally

### Install dependencies

```
npm install
```

### Compile the contracts

```
npx hardhat compile
```

### Run automated tests

```
npm test
```

Or:

```
npx hardhat test --no-compile
```

Expected result:

```
13 passing
0 failing
```

---

## 7. Docker Environment

The Dockerfile included in this project provides complete isolation for running tests without installing Node.js or Hardhat locally.

### Build the Docker image

```
docker build -t nft-contract .
```

### Run the test suite inside Docker

```
docker run --rm nft-contract
```

This executes the full suite inside a clean environment.

---

## 8. Technology Stack

* **Solidity 0.8.19**
* **Hardhat**
* **Ethers.js v6**
* **OpenZeppelin Contracts**
* **Mocha / Chai**
* **Docker**

---

## 9. Deployment (Optional)

A deployment script can be added to deploy the contract to any EVM chain:

```
npx hardhat run scripts/deploy.js --network sepolia
```

Deployment requires:

* RPC URL
* Private key
* Network configuration in `hardhat.config.js`

---

## 10. Extending the Project

This contract can be enhanced with:

* Access control roles (`AccessControl`)
* Public minting with payment
* IPFS metadata management
* Whitelist minting
* Reveal mechanics
* ERC721Enumerable tracking
* Frontend UI for minting

These can be integrated easily due to modular contract design.

---

## 11. Conclusion

This project demonstrates a complete NFT lifecycle:

* Contract design
* Access control
* Metadata handling
* Minting logic
* Burn mechanisms
* Testing methodology
* Docker reproducibility

It represents a secure, maintainable, and industry-grade NFT collection implementation suitable for academic evaluation, hackathons, and real-world applications.

---


