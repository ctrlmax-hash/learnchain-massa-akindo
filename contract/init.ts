import {
  Account,
  Args,
  JsonRpcProvider,
  SmartContract,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

const initContract = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress =
    "AS12Xk4a1YcSxVqZMxP5c48CfNbosvZCTyVxhzkghKz7JWW9oQHwS";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🎓 Initializing LearnChain Contract");
  console.log(`📡 Network: ${networkUrl}`);
  console.log(`📝 Contract: ${contractAddress}`);
  console.log("");

  try {
    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);

    console.log(`💼 Initializing from address: ${account.address}`);
    console.log("");

    // ===================================================
    // MODULE 1: Introduction to Massa and Smart Contracts
    // ===================================================
    const module1Content = `# Introduction to Massa and Smart Contracts

## Welcome to the Massa Ecosystem

Massa is a next-generation blockchain that revolutionizes the world of smart contracts through its unique architecture and innovative features.

## What is Massa?

Massa is a **decentralized blockchain** that stands out with several unique characteristics:

### Revolutionary Multi-Threading Architecture

Unlike traditional blockchains that process transactions sequentially, Massa uses a **multi-threaded** architecture that enables:
- Processing **multiple blocks in parallel**
- Achieving throughput of **10,000 transactions per second**
- Significantly reducing transaction fees
- Guaranteeing fast finality (approximately 32 seconds)

### Smart Contracts on Massa

Massa smart contracts are:
- Written in **AssemblyScript** (similar to TypeScript)
- Compiled to **WebAssembly (Wasm)** for fast execution
- **Deterministic**: same input = same output
- **Immutable**: once deployed, they cannot be modified

## AssemblyScript: The Language of Massa Smart Contracts

AssemblyScript is a subset of TypeScript optimized for WebAssembly:

\`\`\`typescript
// Simple AssemblyScript function example
export function add(a: i32, b: i32): i32 {
  return a + b;
}
\`\`\`

### Differences from TypeScript

- ❌ No union types
- ❌ No optional arguments
- ❌ No exception handling
- ❌ No closures
- ✅ Mandatory static typing
- ✅ Direct access to WebAssembly types (i32, i64, f32, f64)

## Revolutionary Innovation: Autonomous Smart Contracts

Massa is the **first blockchain** to natively implement **Autonomous Smart Contracts (ASC)**:

### The Traditional Problem

On classic blockchains, smart contracts require:
- External actors (bots) to trigger their execution
- Centralized private keys
- Servers that can go down
- Front-running risks

### The Massa Solution

Autonomous Smart Contracts can:
- **Execute automatically** at predefined times
- **Schedule themselves** for future executions
- **React to events** on-chain
- **Guarantee execution** without external dependencies

> 💡 **Example**: A lending contract can automatically liquidate an under-collateralized position without needing an external bot!

## Execution Model and Constraints

### Gas and Fees

Each operation consumes **gas**:
- Measures computational complexity
- Fees are paid in MAS
- Proportional to gas consumption

### Storage Costs

Permanent storage costs **0.001 MAS per byte**:
- Applies to addresses, balances, datastore keys
- Coins are locked for each stored byte
- Released when storage is deleted

## Massa Smart Contracts Use Cases

### DeFi (Decentralized Finance)
- Decentralized exchanges (DEX)
- Lending protocols
- Stablecoins
- Derivatives

### NFTs and Gaming
- NFT marketplaces
- Blockchain games
- Metaverse
- Digital art

### DAOs (Decentralized Autonomous Organizations)
- On-chain governance
- Collective treasury
- Automated voting

### Enterprise Applications
- Supply chain
- Digital identity
- Document certification

## Why Choose Massa?

| Feature | Massa | Classic Blockchains |
|---------|-------|---------------------|
| **Throughput** | 10,000 TPS | 15-100 TPS |
| **Finality** | ~32 seconds | 10-60 minutes |
| **Autonomous Smart Contracts** | ✅ Native | ❌ Require bots |
| **Fees** | Very low | Variable/high |
| **Decentralization** | High | Variable |

## Next Steps

In the following modules, you will:
1. ✍️ Write your first smart contract
2. 💾 Master storage and state management
3. 🤖 Create autonomous smart contracts
4. 🚀 Discover advanced patterns and best practices

## Official Resources

- 📚 Documentation: https://docs.massa.net
- 💻 GitHub: https://github.com/massalabs
- 💬 Discord: https://discord.gg/massa
- 🐦 Twitter: @MassaLabs

---

**Ready to start your journey in the Massa ecosystem?** Let's move to the next module to write your first smart contract! 🚀`;

    // ===================================================
    // MODULE 2: Writing Your First Smart Contract
    // ===================================================
    const module2Content = `# Writing Your First Smart Contract

## Setting Up the Development Environment

### Prerequisites

Before starting, make sure you have:
- **Node.js v18+** installed
- **npm** up to date
- A **Massa wallet** funded with test MAS

### Installing Tools

\`\`\`bash
# Update npm
npm install -g npm

# (Optional) Install a Node.js version manager
npm install -g n
n latest
\`\`\`

## Initializing a Project

### Creating the Project

\`\`\`bash
# Initialize a new smart contract project
npx @massalabs/sc-project-initializer init my-first-sc

# Navigate to the project
cd my-first-sc
\`\`\`

### Project Structure

\`\`\`
my-first-sc/
├── assembly/
│   ├── contracts/      # Your smart contract code
│   │   └── main.ts
│   └── tests/          # Test files
├── .env.example        # Configuration template
├── package.json        # Project dependencies
└── asconfig.json       # AssemblyScript configuration
\`\`\`

### Environment Configuration

\`\`\`bash
# Copy the environment file
cp .env.example .env

# Edit .env and add your private key
# PRIVATE_KEY="Your_private_key_here"
\`\`\`

## Your First Smart Contract: Hello World

### Basic Structure

Let's create a contract that stores and retrieves a greeting message:

\`\`\`typescript
import {
  Storage,
  Context,
  generateEvent
} from "@massalabs/massa-as-sdk";
import { Args } from "@massalabs/as-types";

// Storage key for our message
const GREETING_KEY = "greeting";

/**
 * Constructor - Initialization function
 * Called only once during deployment
 */
export function constructor(argsData: StaticArray<u8>): void {
  // MANDATORY security check
  assert(
    Context.isDeployingContract(),
    "Constructor can only be called during deployment"
  );

  // Deserialize initialization parameter
  const args = new Args(argsData);
  const initialMessage = args
    .nextString()
    .expect("Missing initialization parameter");

  // Store initial message
  Storage.set(GREETING_KEY, initialMessage);

  // Emit an event
  generateEvent(\`Contract initialized with: \${initialMessage}\`);
}

/**
 * Read the greeting message
 */
export function getGreeting(_: StaticArray<u8>): StaticArray<u8> {
  const greeting = Storage.get(GREETING_KEY);
  return greeting;
}

/**
 * Update the greeting message
 */
export function setGreeting(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const newGreeting = args
    .nextString()
    .expect("Missing new message");

  // Store the new message
  Storage.set(GREETING_KEY, newGreeting);

  // Emit an event
  generateEvent(\`Message updated: \${newGreeting}\`);
}
\`\`\`

## Understanding Essential Imports

### massa-as-sdk

\`\`\`typescript
import {
  Storage,      // Key-value storage operations
  Context,      // Execution context information
  generateEvent // Event emission
} from "@massalabs/massa-as-sdk";
\`\`\`

### as-types

\`\`\`typescript
import { Args } from "@massalabs/as-types";
// Class for serializing/deserializing data
\`\`\`

## The Constructor Pattern: Critical Security

### ⚠️ Mandatory Check

\`\`\`typescript
export function constructor(_: StaticArray<u8>): void {
  // ALWAYS include this check!
  assert(
    Context.isDeployingContract(),
    "Constructor only during deployment"
  );

  // Initialization code here...
}
\`\`\`

### Why This Check?

Without this check, **anyone** could call your constructor function after deployment and **reset** your contract's state!

> 🔒 **Golden Rule**: Always verify \`Context.isDeployingContract()\` in your constructor

## Compilation and Deployment

### Step 1: Compile the Contract

\`\`\`bash
# Compile AssemblyScript to WebAssembly
npm run build

# Generated file: build/main.wasm
\`\`\`

### Step 2: Deploy to Buildnet

\`\`\`bash
# Deploy the contract
npm run deploy

# Note the deployed contract address
# Example: AS12abc...xyz
\`\`\`

### Deployment Workflow

1. The contract is compiled to a \`.wasm\` file
2. The deployment script uses \`massa-sc-deployer\`
3. The constructor is called with initialization parameters
4. The contract address is returned

## Testing Your Contract

### Local Testing with massa-sc-tester

\`\`\`bash
# Install the testing tool
npm install --save-dev @massalabs/massa-sc-tester

# Run tests
npm run test
\`\`\`

### Testing on Buildnet

Once deployed, you can interact with your contract via:
- The Massa explorer: https://buildnet-explorer.massa.net
- massa-web3 from your frontend
- Node.js scripts

## Exported Functions

### Important Rules

1. **All public functions** must be exported with \`export\`
2. **Standard signature**: \`function name(args: StaticArray<u8>): StaticArray<u8>\`
3. **Input parameter**: Always \`StaticArray<u8>\` (serialized bytes)
4. **Return**: Always \`StaticArray<u8>\` or \`void\`

### Example with Multiple Parameters

\`\`\`typescript
export function transfer(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);

  // Deserialize multiple parameters
  const recipient = args.nextString().expect("Missing recipient");
  const amount = args.nextU64().expect("Missing amount");

  // Transfer logic...
  generateEvent(\`Transfer of \${amount} to \${recipient}\`);
}
\`\`\`

## Events and Logs

### Generating Events

\`\`\`typescript
import { generateEvent } from "@massalabs/massa-as-sdk";

export function myFunction(_: StaticArray<u8>): void {
  // Do something...

  // Emit an event for tracking
  generateEvent("Action completed successfully!");
}
\`\`\`

### Importance of Events

- 📊 **Traceability**: Track operation history
- 🔍 **Debugging**: Identify issues
- 🖥️ **Frontend**: Inform the user in real-time
- 📈 **Analytics**: Collect statistics

## Your First Contract Checklist

- ✅ Correct imports (\`Storage\`, \`Context\`, \`generateEvent\`, \`Args\`)
- ✅ Constructor with \`isDeployingContract()\` check
- ✅ Exported functions with correct signature
- ✅ Error handling with \`assert()\` and \`.expect()\`
- ✅ Event emission for important actions
- ✅ Tests written and passing
- ✅ Successful compilation
- ✅ Deployment to Buildnet

## Next Steps

Now that you've deployed your first smart contract, you're ready for:
- 💾 Mastering **storage** and state management
- 🔐 Implementing **access controls**
- 🤖 Creating **autonomous smart contracts**

Congratulations on this first step in the Massa ecosystem! 🎉`;

    // ===================================================
    // MODULE 3: Storage and State Management
    // ===================================================
    const module3Content = `# Storage and State Management

## Massa Storage Architecture

Massa smart contracts use a **key-value datastore** to persist data between executions.

### Storage Characteristics

- 📦 **Type**: Key-value store
- 💾 **Persistence**: Data survives between calls
- 🔢 **Format**: Everything is stored as **bytes** (StaticArray<u8>)
- 💰 **Cost**: **0.001 MAS per byte** of stored data

## Storage Module: Basic Operations

### Importing the Module

\`\`\`typescript
import { Storage } from "@massalabs/massa-as-sdk";
\`\`\`

### Operations on the Current Contract

#### 1. Writing Data

\`\`\`typescript
// Store a value
Storage.set(key: string, value: StaticArray<u8>): void

// Example
const data = new Args().add("Hello Massa").serialize();
Storage.set("greeting", data);
\`\`\`

#### 2. Reading Data

\`\`\`typescript
// Retrieve a value
Storage.get(key: string): StaticArray<u8>

// Example
const data = Storage.get("greeting");
const args = new Args(data);
const greeting = args.nextString().expect("Greeting not found");
\`\`\`

#### 3. Checking Existence

\`\`\`typescript
// Check if a key exists
Storage.has(key: string): bool

// Example
if (Storage.has("greeting")) {
  generateEvent("Message already exists");
} else {
  generateEvent("No message stored");
}
\`\`\`

#### 4. Deleting Data

\`\`\`typescript
// Delete an entry
Storage.del(key: string): void

// Example - Frees storage and recovers locked MAS!
Storage.del("greeting");
\`\`\`

### Operations on Other Contracts

\`\`\`typescript
import { Address } from "@massalabs/massa-as-sdk";

const targetAddress = new Address("AS12abc...xyz");

// Read another contract's storage
Storage.getOf(targetAddress, "balance");

// Write (if authorized)
Storage.setOf(targetAddress, "approved", data);

// Check
Storage.hasOf(targetAddress, "owner");

// Delete (if authorized)
Storage.deleteOf(targetAddress, "tempData");
\`\`\`

## Serialization with Args

### Why Serialization?

Storage can only store **bytes**. To store complex types, you need to:
1. **Serialize**: Convert to bytes before storage
2. **Deserialize**: Convert back to usable types after reading

### Writing Data (Serialization)

#### Simple Value

\`\`\`typescript
import { Args } from "@massalabs/as-types";

// Serialize a string
const data = new Args()
  .add("Hello Massa")
  .serialize();

Storage.set("message", data);
\`\`\`

#### Multiple Values

\`\`\`typescript
// Serialize multiple values
const userData = new Args()
  .add("Alice")                    // name
  .add<u8>(25)                     // age
  .addU64(BigInt(1000))            // balance
  .add(true)                       // isActive
  .serialize();

Storage.set("user:alice", userData);
\`\`\`

### Reading Data (Deserialization)

\`\`\`typescript
// Retrieve and deserialize
const data = Storage.get("user:alice");
const args = new Args(data);

const name = args.nextString().expect("Name missing");
const age = args.next<u8>().expect("Age missing");
const balance = args.nextU64().expect("Balance missing");
const isActive = args.next<bool>().expect("Status missing");

generateEvent(\`User: \${name}, Age: \${age}, Balance: \${balance}\`);
\`\`\`

### Types Supported by Args

| Type | Add Method | Read Method |
|------|-----------|-------------|
| String | \`.add(value)\` | \`.nextString()\` |
| u8 | \`.add<u8>(value)\` | \`.next<u8>()\` |
| u64 | \`.addU64(value)\` | \`.nextU64()\` |
| bool | \`.add(value)\` | \`.next<bool>()\` |
| Address | \`.add(address)\` | \`.next<Address>()\` |
| bytes | \`.addUint8Array()\` | \`.nextBytes()\` |

## Context Module: Execution Information

### Importing the Module

\`\`\`typescript
import { Context } from "@massalabs/massa-as-sdk";
\`\`\`

### Available Functions

#### Identifying the Caller

\`\`\`typescript
// Get the caller's address (like msg.sender in Solidity)
const caller: Address = Context.caller();

generateEvent(\`Called by: \${caller.toString()}\`);
\`\`\`

#### Current Contract Address

\`\`\`typescript
// Get the current contract's address (like address(this))
const contractAddress: Address = Context.callee();
\`\`\`

#### Transferred Coins

\`\`\`typescript
// Amount of MAS sent with the call (like msg.value)
const amount: u64 = Context.transferredCoins();

assert(amount >= 1000000000, "Minimum 1 MAS required");
\`\`\`

#### Checking Deployment

\`\`\`typescript
// Check if we're in deployment phase
const isDeploying: bool = Context.isDeployingContract();

// Usage in constructor
assert(isDeploying, "Constructor only during deployment");
\`\`\`

#### Temporal Information

\`\`\`typescript
// Get current timestamp (in milliseconds)
const now: u64 = Context.timestamp();

// Example: Check a deadline
const deadline = 1704067200000; // January 1, 2024
assert(now <= deadline, "Deadline exceeded");
\`\`\`

#### Remaining Gas

\`\`\`typescript
// Check remaining gas
const gasLeft: u64 = Context.remainingGas();

if (gasLeft < 100000) {
  generateEvent("Warning: Low gas!");
}
\`\`\`

#### Call Stack

\`\`\`typescript
// Get the call stack
const stack: Array<Address> = Context.callStack();

generateEvent(\`Call depth: \${stack.length}\`);
\`\`\`

## Common Storage Patterns

### 1. Mapping (Key-Value)

\`\`\`typescript
// Store a balance per address
function setBalance(address: string, balance: u64): void {
  const key = \`balance:\${address}\`;
  const data = new Args().addU64(balance).serialize();
  Storage.set(key, data);
}

function getBalance(address: string): u64 {
  const key = \`balance:\${address}\`;
  if (!Storage.has(key)) {
    return 0; // Default balance
  }
  const data = Storage.get(key);
  return new Args(data).nextU64().expect("Invalid balance");
}
\`\`\`

### 2. Counter

\`\`\`typescript
const COUNTER_KEY = "counter";

function incrementCounter(): u64 {
  let count: u64 = 0;

  if (Storage.has(COUNTER_KEY)) {
    const data = Storage.get(COUNTER_KEY);
    count = new Args(data).nextU64().expect("Invalid counter");
  }

  count++;

  const newData = new Args().addU64(count).serialize();
  Storage.set(COUNTER_KEY, newData);

  return count;
}
\`\`\`

### 3. Access Control

\`\`\`typescript
const OWNER_KEY = "owner";

export function constructor(_: StaticArray<u8>): void {
  assert(Context.isDeployingContract(), "Constructor only");

  // Store the creator as owner
  const owner = Context.caller().toString();
  Storage.set(OWNER_KEY, owner);
}

function onlyOwner(): void {
  const owner = Storage.get(OWNER_KEY);
  const caller = Context.caller().toString();

  assert(owner == caller, "Access denied: Only owner can call");
}

export function adminFunction(_: StaticArray<u8>): void {
  onlyOwner(); // Check permissions

  // Protected code here...
  generateEvent("Admin action performed");
}
\`\`\`

## Storage Optimization

### 💰 Storage Costs

Reminder: **0.001 MAS per byte**

\`\`\`typescript
// Example: Storing "Hello World" (11 characters)
// Cost: 11 bytes × 0.001 MAS = 0.011 MAS
\`\`\`

### ✅ Best Practices

1. **Minimize Stored Data**
   - Store only essentials
   - Consider off-chain storage for large volumes

2. **Use Optimal Types**
   \`\`\`typescript
   // ❌ Bad: u64 for a counter of 0-255
   const count: u64 = 42; // 8 bytes

   // ✅ Good: u8 is enough
   const count: u8 = 42; // 1 byte
   \`\`\`

3. **Group Related Data**
   \`\`\`typescript
   // ❌ Bad: Multiple keys
   Storage.set("user:name", name);
   Storage.set("user:age", age);
   Storage.set("user:balance", balance);

   // ✅ Good: One key, multiple values
   const userData = new Args()
     .add(name)
     .add<u8>(age)
     .addU64(balance)
     .serialize();
   Storage.set("user:data", userData);
   \`\`\`

4. **Delete Obsolete Data**
   \`\`\`typescript
   // Free storage and recover MAS!
   if (isDataObsolete) {
     Storage.del("old_data");
   }
   \`\`\`

5. **Memory vs Storage**
   \`\`\`typescript
   // ✅ Local variables (memory) for temporary data
   let tempSum: u64 = 0;
   for (let i = 0; i < 100; i++) {
     tempSum += i;
   }

   // ❌ DO NOT store temporary calculations
   // Storage.set("temp", ...); // AVOID!
   \`\`\`

## Event Emission

### Generating Events

\`\`\`typescript
import { generateEvent } from "@massalabs/massa-as-sdk";

export function transfer(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const to = args.nextString().expect("Recipient missing");
  const amount = args.nextU64().expect("Amount missing");

  // Perform the transfer...

  // Emit an event for tracking
  generateEvent(\`Transfer: \${amount} MAS to \${to}\`);
}
\`\`\`

### Importance of Events

- 📊 **Audit Trail**: Operation history
- 🖥️ **Frontend Interface**: Real-time updates
- 🔍 **Debugging**: Trace execution
- 📈 **Analytics**: Usage statistics

## Summary

In this module, you learned:

✅ Massa's key-value storage model
✅ CRUD operations (Create, Read, Update, Delete)
✅ Serialization/deserialization with Args
✅ Context module functions
✅ Common patterns (mapping, counter, access control)
✅ Storage optimization to reduce costs
✅ The importance of events

**Next step**: Discover Autonomous Smart Contracts and Deferred Calls! 🚀`;

    // Continue with modules 4 and 5...
    const module4Content = `# Autonomous Smart Contracts and Deferred Calls

## The Autonomous Smart Contracts Revolution

Massa is the **first blockchain** to natively implement smart contracts capable of **executing automatically** without external intervention.

## The Problem with Traditional Blockchains

### Dependency on Keepers/Bots

On classic blockchains:
- ❌ Contracts cannot execute themselves
- ❌ Need "keeper bots" with private keys
- ❌ Centralized servers that can go down
- ❌ Risk of private key compromise
- ❌ Infrastructure costs to maintain bots
- ❌ Vulnerability to front-running

### Concrete Example: DeFi Liquidation

On Ethereum:
\`\`\`
1. Position becomes under-collateralized
2. ⏰ Wait for an external bot to detect the situation
3. ⏰ Bot must have gas and stable connection
4. ⏰ Bot submits a liquidation transaction
5. ⏰ Transaction can be front-run
\`\`\`

On Massa with ASC:
\`\`\`
1. Position becomes under-collateralized
2. ✅ Contract triggers automatically
3. ✅ Guaranteed and atomic liquidation
4. ✅ No front-running possible
\`\`\`

## Async Messages vs Deferred Calls

Massa offers **two mechanisms** for asynchronous execution:

### Async Messages

📨 **Asynchronous messages** to a deterministic mempool

**Characteristics:**
- ✅ Synchronized across all nodes
- ✅ Used for inter-thread communication
- ⚠️ Execution not guaranteed (depends on available gas)
- 💰 Less expensive

**Use Cases:**
- NFT evolution over time
- Cosmetic actions
- Data cleanup
- Non-critical operations

### Deferred Calls

⏰ **Scheduled calls with execution guarantee**

**Characteristics:**
- ✅ **Absolute guarantee** of execution at the planned slot
- ✅ Maximum priority (before blocks and async messages)
- ✅ Synchronous execution on all nodes
- 💰 More expensive but reliable

**Use Cases:**
- Financial liquidations
- Option/derivative expiration
- Recurring payments (subscriptions)
- DAO proposal executions

## How Deferred Calls Work

### Two-Step Process

#### Step 1: Quote Request

The contract submits:
- 📅 **Target slot**: Future execution moment
- ⛽ **Maximum gas**: Required gas amount
- 📏 **Parameter size**: Data length

The system calculates fees based on:
- 💵 Base fee (adjusted according to average usage)
- ⛽ Requested gas amount
- 📊 Target slot occupation
- 💾 Storage costs

#### Step 2: Registration

The contract pays:
- 🔥 **Fees**: Burned
- 💰 **Coins**: Locked for the call

The system returns:
- 🆔 **Unique ID** of the deferred call

### Execution Guarantees

✅ The deferred call is **guaranteed** to execute at the planned slot
✅ Execution **independent** of blocks and async messages
✅ **All nodes** execute synchronously

### Execution Order in a Slot

\`\`\`
1. ⏰ Deferred Calls (absolute priority)
2. 📦 Block execution (if present)
3. 📨 Async Messages (if gas remaining)
\`\`\`

This order ensures that critical operations execute first.

## Deferred Calls Constraints

- ⏱️ Limited to \`DEFERRED_CALL_MAX_FUTURE_SLOTS\` slots in advance
- ❌ Can be canceled before execution (coins refunded, fees kept)
- ⚠️ If execution fails, coins are returned to the contract

## Autonomous Smart Contracts Use Cases

### 1. Financial Applications (DeFi)

#### Scheduled Payments
\`\`\`typescript
// Automatic monthly subscription
export function scheduleSubscriptionPayment(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const subscriber = args.nextString().expect("Subscriber missing");
  const amount = args.nextU64().expect("Amount missing");

  // Schedule a payment in 30 days
  const futureSlot = Context.timestamp() + (30 * 24 * 60 * 60 * 1000);

  // Create the deferred call
  const callArgs = new Args()
    .add(subscriber)
    .addU64(amount)
    .serialize();

  // ... (scheduling code)

  generateEvent(\`Subscription scheduled for \${subscriber}\`);
}
\`\`\`

#### Automatic Liquidations
\`\`\`typescript
// Monitor a position and liquidate if necessary
export function checkAndLiquidate(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const positionId = args.nextU64().expect("Position ID missing");

  const collateralRatio = calculateCollateralRatio(positionId);

  if (collateralRatio < 150) {
    // Under-collateralized position, liquidate!
    liquidatePosition(positionId);
    generateEvent(\`Position \${positionId} liquidated\`);
  } else {
    // Re-schedule a check in 1 hour
    scheduleNextCheck(positionId, 3600);
  }
}
\`\`\`

### 2. NFTs and Gaming

#### NFT Evolution Over Time
\`\`\`typescript
// A "Tamagotchi" NFT that evolves automatically
export function evolveNFT(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const tokenId = args.nextU64().expect("Token ID missing");

  // Read current state
  const currentStage = getNFTStage(tokenId);

  // Evolve to next stage
  const nextStage = currentStage + 1;
  setNFTStage(tokenId, nextStage);

  // Schedule next evolution in 7 days
  scheduleEvolution(tokenId, 7 * 24 * 3600);

  generateEvent(\`NFT \${tokenId} evolved to stage \${nextStage}\`);
}
\`\`\`

### 3. DAOs and Governance

#### Automatic Proposal Execution
\`\`\`typescript
// Execute a proposal after voting ends
export function executeProposal(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const proposalId = args.nextU64().expect("Proposal ID missing");

  // Check that voting has ended
  const votingEndTime = getProposalEndTime(proposalId);
  assert(Context.timestamp() >= votingEndTime, "Voting in progress");

  // Check the result
  const approved = isProposalApproved(proposalId);

  if (approved) {
    // Execute the proposal action
    executeProposalAction(proposalId);
    generateEvent(\`Proposal \${proposalId} executed\`);
  } else {
    generateEvent(\`Proposal \${proposalId} rejected\`);
  }
}
\`\`\`

### 4. DeFi Arbitrage

#### Atomic Arbitrage Bot
\`\`\`typescript
// Monitor two DEXs and arbitrage if profitable
export function checkArbitrage(_: StaticArray<u8>): void {
  // Get prices on two DEXs
  const priceDEX1 = getPriceFromDEX1("TOKEN_A", "TOKEN_B");
  const priceDEX2 = getPriceFromDEX2("TOKEN_A", "TOKEN_B");

  // Calculate the opportunity
  const spread = calculateSpread(priceDEX1, priceDEX2);

  if (spread > MIN_PROFITABLE_SPREAD) {
    // Execute arbitrage atomically
    executeArbitrage(priceDEX1, priceDEX2);
    generateEvent(\`Arbitrage executed: \${spread}% spread\`);
  }

  // Re-schedule a check in 10 seconds
  scheduleNextCheck(10);
}
\`\`\`

## Technical Advantages of ASC

### 1. Atomicity

> "Observing both DEXs and executing both orders happens **atomically**"

**Benefits:**
- ✅ No front-running possible
- ✅ Zero slippage
- ✅ Guaranteed transactions with observed prices

### 2. Complete Decentralization

- ✅ No dependency on centralized providers
- ✅ No trusted third parties
- ✅ No private infrastructure

### 3. Absolute Reliability

- ✅ Guaranteed execution
- ✅ No risk of keeper bot failure
- ✅ No blocking network congestion

## Inter-Contract Communication

### Calling Another Contract

\`\`\`typescript
import { Address, call } from "@massalabs/massa-as-sdk";
import { Args } from "@massalabs/as-types";

export function callExternalContract(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const targetAddress = new Address(
    args.nextString().expect("Address missing")
  );

  // Prepare arguments
  const callArgs = new Args()
    .add("parameter1")
    .addU64(BigInt(1000))
    .serialize();

  // Call the external contract
  call(
    targetAddress,
    "externalFunction",  // Function name
    callArgs,            // Serialized arguments
    0                    // MAS to transfer (0 for non-payable)
  );

  generateEvent("External call made");
}
\`\`\`

### Call Stack

When function F of contract C executes with stack [A, B, C] and calls contract D:

\`\`\`
Before: [A, B, C]
        ↓
After:  [A, B, C, D]
\`\`\`

## Practical Examples from massa-sc-examples Repository

The official repository contains several examples:
- **hello-world**: Introductory project
- **async-call**: Asynchronous interactions
- **deferred-call-manager**: Deferred calls management
- **fungible-token**: Token implementation
- **airdrop**: Token distribution

📚 Repo: https://github.com/massalabs/massa-sc-examples

## Best Practices for ASC

### 1. Gas Management
\`\`\`typescript
// Always check gas before expensive operation
const gasLeft = Context.remainingGas();
assert(gasLeft >= MIN_GAS_REQUIRED, "Insufficient gas");
\`\`\`

### 2. Error Handling
\`\`\`typescript
// If a deferred call fails, coins are returned
// Implement retry logic if necessary
export function retryableOperation(argsData: StaticArray<u8>): void {
  // Attempt the operation
  const success = tryOperation();

  if (!success) {
    // Schedule a retry in 1 minute
    scheduleRetry(60);
  }
}
\`\`\`

### 3. Canceling Deferred Calls
\`\`\`typescript
// Keep the deferred call ID for possible cancellation
const DEFERRED_CALL_ID_KEY = "deferred_id";

export function cancelScheduledOperation(_: StaticArray<u8>): void {
  const deferredId = Storage.get(DEFERRED_CALL_ID_KEY);

  // Cancel the call (coins refunded, fees kept)
  // cancelDeferredCall(deferredId);

  Storage.del(DEFERRED_CALL_ID_KEY);
  generateEvent("Scheduled operation canceled");
}
\`\`\`

## Summary

Massa's Autonomous Smart Contracts allow you to:

✅ **Eliminate external dependencies** (no keeper bots)
✅ **Guarantee execution** of critical operations
✅ **Create truly decentralized applications**
✅ **Innovate** with new use cases impossible elsewhere

Deferred Calls are perfect for:
- 💰 Financial applications requiring precision
- ⏰ Time-sensitive operations
- 🔒 Critical actions requiring execution guarantee

**Next step**: Advanced patterns and production best practices! 🚀`;

    const module5Content = `# Advanced Patterns and Best Practices

## Massa Token Standards (MRC)

Massa defines standards to ensure interoperability between contracts and applications.

### MRC20 - Fungible Tokens

**Equivalent to Ethereum's ERC20**

\`\`\`typescript
// Standard MRC20 interface
interface MRC20 {
  totalSupply(): u64;
  balanceOf(account: Address): u64;
  transfer(to: Address, amount: u64): bool;
  allowance(owner: Address, spender: Address): u64;
  approve(spender: Address, amount: u64): bool;
  transferFrom(from: Address, to: Address, amount: u64): bool;
}
\`\`\`

**Extensions:**
- 🔥 **Burnable**: Ability to burn tokens
- ⚒️ **Mintable**: Creating new tokens
- ⏸️ **Pausable**: Pause transfers

### MRC721 - NFTs (Non-Fungible Tokens)

**Standard for unique digital assets**

\`\`\`typescript
// Standard MRC721 interface
interface MRC721 {
  balanceOf(owner: Address): u64;
  ownerOf(tokenId: u64): Address;
  transferFrom(from: Address, to: Address, tokenId: u64): void;
  approve(to: Address, tokenId: u64): void;
  getApproved(tokenId: u64): Address;
  setApprovalForAll(operator: Address, approved: bool): void;
  isApprovedForAll(owner: Address, operator: Address): bool;
}
\`\`\`

**Extensions:**
- 📊 **Enumerable**: Token enumeration
- 📝 **Metadata**: URI metadata

### MRC1155 - Multi-Token Standard

**Manages multiple token types in a single contract**

Supports both:
- 🪙 Fungible tokens
- 🖼️ Non-fungible tokens

### Massa DNS

**Decentralized naming system**
- 🌐 Links domain names to addresses
- 🔐 Establishes ownership records
- 🌍 Decentralized web hosting

📚 Repository: https://github.com/massalabs/massa-standards

## Gas Optimization

### 1. Storage Optimization

**Storage is the most expensive operation (100x more expensive than memory)**

#### ✅ Best Practices

\`\`\`typescript
// ❌ BAD: Excessive storage
Storage.set("temp1", value1);
Storage.set("temp2", value2);
Storage.set("temp3", value3);

// ✅ GOOD: Group data
const data = new Args()
  .add(value1)
  .add(value2)
  .add(value3)
  .serialize();
Storage.set("grouped_data", data);
\`\`\`

#### Use Memory for Temporary Data

\`\`\`typescript
// ✅ GOOD: Local variables for calculations
export function calculateSum(_: StaticArray<u8>): StaticArray<u8> {
  let sum: u64 = 0; // Local memory

  for (let i: u64 = 0; i < 1000; i++) {
    sum += i;
  }

  // Store only the final result
  const result = new Args().addU64(sum).serialize();
  return result;
}
\`\`\`

#### Delete Unused Data

\`\`\`typescript
// Free storage to recover locked MAS
export function cleanup(_: StaticArray<u8>): void {
  const expiredKeys = getExpiredKeys();

  for (let i = 0; i < expiredKeys.length; i++) {
    Storage.del(expiredKeys[i]); // Recovers 0.001 MAS/byte
  }

  generateEvent(\`\${expiredKeys.length} entries cleaned\`);
}
\`\`\`

### 2. Type Optimization

\`\`\`typescript
// ❌ BAD: Oversized type
const count: u64 = 42; // 8 bytes to store 0-255

// ✅ GOOD: Optimal type
const count: u8 = 42; // 1 byte is enough

// ❌ BAD: Multiple small storages
Storage.set("flag1", ...); // Cost: key + value
Storage.set("flag2", ...); // Cost: key + value
Storage.set("flag3", ...); // Cost: key + value

// ✅ GOOD: Combined bitflags
const flags: u8 = 0b00000111; // 3 flags in 1 byte
Storage.set("flags", new Args().add(flags).serialize());
\`\`\`

### 3. Loop Optimization

\`\`\`typescript
// ❌ BAD: Storage read in loop
for (let i = 0; i < count; i++) {
  const value = Storage.get(\`item_\${i}\`); // Very expensive!
  processValue(value);
}

// ✅ GOOD: Load once, process in memory
const allItems = Storage.get("all_items");
const args = new Args(allItems);

for (let i = 0; i < count; i++) {
  const value = args.nextU64().expect("Item missing");
  processValue(value);
}
\`\`\`

### 4. Batch Operations

\`\`\`typescript
// ❌ BAD: Separate calls
export function transferMultiple(argsData: StaticArray<u8>): void {
  // Each call costs gas...
  transfer(recipient1, amount1);
  transfer(recipient2, amount2);
  transfer(recipient3, amount3);
}

// ✅ GOOD: Grouped operation
export function batchTransfer(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const count = args.nextU32().expect("Count missing");

  // Process all transfers in one transaction
  for (let i: u32 = 0; i < count; i++) {
    const recipient = args.nextString().expect("Recipient missing");
    const amount = args.nextU64().expect("Amount missing");
    transferInternal(recipient, amount);
  }

  generateEvent(\`Batch transfer: \${count} recipients\`);
}
\`\`\`

## Security Patterns

### 1. Constructor Protection

\`\`\`typescript
export function constructor(argsData: StaticArray<u8>): void {
  // ✅ ALWAYS include this check
  assert(
    Context.isDeployingContract(),
    "Constructor only during deployment"
  );

  // Secure initialization
  const owner = Context.caller().toString();
  Storage.set("owner", owner);
}
\`\`\`

### 2. Access Control

#### Owner Pattern

\`\`\`typescript
const OWNER_KEY = "owner";

function onlyOwner(): void {
  const owner = Storage.get(OWNER_KEY);
  const caller = Context.caller().toString();

  assert(
    owner == caller,
    "Access denied: Only owner can call"
  );
}

export function adminFunction(_: StaticArray<u8>): void {
  onlyOwner(); // Check first!

  // Protected code...
  generateEvent("Admin action performed");
}
\`\`\`

#### Role-Based Access Control (RBAC) Pattern

\`\`\`typescript
const ROLE_ADMIN: u8 = 1;
const ROLE_MINTER: u8 = 2;
const ROLE_BURNER: u8 = 4;

function hasRole(address: string, role: u8): bool {
  const key = \`role:\${address}\`;
  if (!Storage.has(key)) {
    return false;
  }

  const data = Storage.get(key);
  const userRoles = new Args(data).next<u8>().expect("Invalid roles");

  return (userRoles & role) != 0;
}

function requireRole(role: u8): void {
  const caller = Context.caller().toString();
  assert(hasRole(caller, role), "Access denied: insufficient role");
}

export function mint(argsData: StaticArray<u8>): void {
  requireRole(ROLE_MINTER); // Check role

  // Mint tokens...
}
\`\`\`

### 3. Input Validation

\`\`\`typescript
export function transfer(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);

  const recipient = args.nextString().expect("Missing recipient");
  const amount = args.nextU64().expect("Missing amount");

  // ✅ Validation 1: Positive amount
  assert(amount > 0, "Amount must be positive");

  // ✅ Validation 2: Valid recipient
  assert(recipient.length > 0, "Invalid recipient");

  // ✅ Validation 3: Sufficient balance
  const balance = getBalance(Context.caller().toString());
  assert(balance >= amount, "Insufficient balance");

  // ✅ Validation 4: No self-transfer
  const caller = Context.caller().toString();
  assert(recipient != caller, "Cannot transfer to self");

  // Perform the transfer...
}
\`\`\`

### 4. Reentrancy Protection

\`\`\`typescript
const LOCKED_KEY = "locked";

function nonReentrant(): void {
  // Check if already in progress
  if (Storage.has(LOCKED_KEY)) {
    const data = Storage.get(LOCKED_KEY);
    const isLocked = new Args(data).next<bool>().expect("Invalid lock");
    assert(!isLocked, "Reentrant call detected");
  }

  // Lock
  Storage.set(LOCKED_KEY, new Args().add(true).serialize());
}

function unlock(): void {
  Storage.set(LOCKED_KEY, new Args().add(false).serialize());
}

export function criticalFunction(argsData: StaticArray<u8>): void {
  nonReentrant(); // Check and lock

  // Critical code here...

  unlock(); // Unlock
}
\`\`\`

### 5. Overflow/Underflow Protection

\`\`\`typescript
// AssemblyScript has built-in checks, but be vigilant

export function safeAdd(a: u64, b: u64): u64 {
  const result = a + b;
  assert(result >= a, "Overflow detected");
  return result;
}

export function safeSub(a: u64, b: u64): u64 {
  assert(a >= b, "Underflow detected");
  return a - b;
}
\`\`\`

## Testing and Debugging

### 1. Testing with massa-sc-tester

\`\`\`bash
# Install the tool
npm install --save-dev @massalabs/massa-sc-tester

# Configure in package.json
{
  "scripts": {
    "test": "massa-sc-tester"
  }
}

# Run tests
npm run test
\`\`\`

**Generated files:**
- \`trace.json\`: Detailed execution trace
- \`ledger.json\`: Ledger state after execution

### 2. Events for Debugging

\`\`\`typescript
export function complexFunction(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const value = args.nextU64().expect("Value missing");

  // ✅ Log input
  generateEvent(\`Input: value=\${value}\`);

  // Processing...
  const result = process(value);

  // ✅ Log intermediate steps
  generateEvent(\`Processed: result=\${result}\`);

  // ✅ Log context
  generateEvent(\`Caller: \${Context.caller().toString()}\`);
  generateEvent(\`Gas left: \${Context.remainingGas()}\`);
}
\`\`\`

### 3. Testing on Buildnet

\`\`\`bash
# Deploy on Buildnet
npm run deploy

# Test functions
massa-client call_smart_contract \
  <contract_address> \
  <function_name> \
  <parameters> \
  --fee 0.01
\`\`\`

## Common Pitfalls to Avoid

### 1. AssemblyScript Limitations

\`\`\`typescript
// ❌ ERROR: No exceptions
try {
  riskyOperation();
} catch (e) {
  handleError(); // Impossible!
}

// ✅ GOOD: Use assert and return values
const success = riskyOperation();
assert(success, "Operation failed");
\`\`\`

\`\`\`typescript
// ❌ ERROR: No union types
let value: string | number = "hello";

// ✅ GOOD: Explicit typing
let value: string = "hello";
\`\`\`

### 2. Serialization Errors

\`\`\`typescript
// ❌ ERROR: Forgetting serialization
const value = "Hello";
Storage.set("key", value); // Incompatible type!

// ✅ GOOD: Always serialize
const value = "Hello";
const data = new Args().add(value).serialize();
Storage.set("key", data);
\`\`\`

### 3. Unhandled Storage Keys

\`\`\`typescript
// ❌ ERROR: Not checking existence
const data = Storage.get("balance"); // May not exist!
const balance = new Args(data).nextU64().unwrap();

// ✅ GOOD: Check and handle cases
let balance: u64 = 0;
if (Storage.has("balance")) {
  const data = Storage.get("balance");
  balance = new Args(data).nextU64().expect("Invalid balance");
}
\`\`\`

### 4. Insufficient Gas

\`\`\`typescript
// ✅ Always check gas for expensive operations
export function expensiveOperation(_: StaticArray<u8>): void {
  const gasLeft = Context.remainingGas();
  const MIN_GAS = 100000;

  assert(gasLeft >= MIN_GAS, "Insufficient gas for this operation");

  // Expensive operation...
}
\`\`\`

## Frontend Integration with massa-web3

### Installation

\`\`\`bash
npm install @massalabs/massa-web3
\`\`\`

### Reading Data

\`\`\`typescript
import { Client, JsonRPCClient, bytesToStr } from "@massalabs/massa-web3";

// Initialize the client
const client = JsonRPCClient.buildnet();

// Read data
const response = await client.publicApi().getDatastoreEntry({
  address: "AS12abc...xyz",
  key: "greeting"
});

const greeting = bytesToStr(response.candidate_value);
console.log("Message:", greeting);
\`\`\`

### Calling Functions

\`\`\`typescript
import { SmartContract, Args } from "@massalabs/massa-web3";

const contract = new SmartContract(client, contractAddress);

// Call a function (modifies state)
const operation = await contract.call(
  "setGreeting",
  new Args().add("Hello from Web3!"),
  {
    coins: 0,
    maxGas: 1000000,
    fee: 0
  }
);

console.log("Transaction:", operation.id);

// Read a function (no modification)
const result = await contract.read(
  "getGreeting",
  new Args(),
  { maxGas: 100000 }
);

console.log("Result:", bytesToStr(result.returnValue));
\`\`\`

## Advanced Patterns

### 1. Upgradeable Contract (Proxy Pattern)

\`\`\`typescript
const IMPLEMENTATION_KEY = "implementation";

export function constructor(argsData: StaticArray<u8>): void {
  assert(Context.isDeployingContract(), "Constructor only");

  const args = new Args(argsData);
  const implementationAddress = args.nextString().expect("Impl missing");

  Storage.set(IMPLEMENTATION_KEY, implementationAddress);
}

export function upgrade(argsData: StaticArray<u8>): void {
  onlyOwner();

  const args = new Args(argsData);
  const newImplementation = args.nextString().expect("Impl missing");

  Storage.set(IMPLEMENTATION_KEY, newImplementation);
  generateEvent(\`Upgraded to \${newImplementation}\`);
}

// Delegate calls to implementation
export function delegateCall(argsData: StaticArray<u8>): void {
  const impl = Storage.get(IMPLEMENTATION_KEY);
  const implAddress = new Address(impl);

  // Call implementation
  call(implAddress, "execute", argsData, 0);
}
\`\`\`

### 2. Multi-Signature Wallet

\`\`\`typescript
const OWNERS_KEY = "owners";
const THRESHOLD_KEY = "threshold";

function requireMultiSig(proposalId: u64): void {
  const approvals = getApprovals(proposalId);
  const threshold = getThreshold();

  assert(
    approvals >= threshold,
    \`Insufficient approvals: \${approvals}/\${threshold}\`
  );
}

export function executeProposal(argsData: StaticArray<u8>): void {
  const args = new Args(argsData);
  const proposalId = args.nextU64().expect("Proposal ID missing");

  requireMultiSig(proposalId); // Check signatures

  // Execute the proposal
  executeProposalAction(proposalId);
}
\`\`\`

### 3. Token Vesting

\`\`\`typescript
export function claimVestedTokens(argsData: StaticArray<u8>): void {
  const caller = Context.caller().toString();
  const now = Context.timestamp();

  // Calculate unlocked tokens
  const totalVested = getTotalVested(caller);
  const vestingStart = getVestingStart(caller);
  const vestingDuration = getVestingDuration(caller);

  const elapsed = now - vestingStart;
  let claimable: u64 = 0;

  if (elapsed >= vestingDuration) {
    claimable = totalVested;
  } else {
    claimable = (totalVested * elapsed) / vestingDuration;
  }

  const alreadyClaimed = getClaimed(caller);
  const toClaim = claimable - alreadyClaimed;

  assert(toClaim > 0, "No tokens to claim");

  // Transfer tokens
  transfer(caller, toClaim);
  setClaimed(caller, claimable);

  generateEvent(\`\${toClaim} tokens claimed by \${caller}\`);
}
\`\`\`

## Production Checklist

Before deploying to mainnet:

### Development
- ✅ Code thoroughly tested
- ✅ Successful tests on Buildnet
- ✅ No hardcoded sensitive data
- ✅ Events for all critical actions

### Security
- ✅ Constructor protected with \`isDeployingContract()\`
- ✅ Access controls implemented
- ✅ All inputs validated
- ✅ Reentrancy protection
- ✅ No overflow/underflow possible

### Optimization
- ✅ Minimal storage
- ✅ Optimal types
- ✅ Batch operations where possible
- ✅ Cleanup of obsolete data

### Documentation
- ✅ Code commented
- ✅ README with instructions
- ✅ Public functions documented
- ✅ Security audit (recommended)

## Resources and Documentation

### Official Documentation
- 📚 Docs: https://docs.massa.net
- 🛠️ AS-SDK: https://as-sdk.docs.massa.net
- 🌐 Web3: https://web3.docs.massa.net
- 📦 AS-Types: https://as-types.docs.massa.net
- 🎯 Standards: https://sc-standards.docs.massa.net

### GitHub
- 💻 Examples: https://github.com/massalabs/massa-sc-examples
- 🧰 Toolkit: https://github.com/massalabs/massa-sc-toolkit
- 📜 Standards: https://github.com/massalabs/massa-standards
- 🔧 SDK: https://github.com/massalabs/massa-as-sdk
- 🧪 Tester: https://github.com/massalabs/massa-sc-tester

### Community
- 💬 Discord: https://discord.gg/massa
- 🐦 Twitter: @MassaLabs
- 📖 Blog: https://massa.net/blog

## Conclusion

Congratulations! You have now mastered:

✅ The **fundamentals of Massa** and AssemblyScript
✅ **Writing smart contracts** with best practices
✅ Optimized **storage and state management**
✅ Revolutionary **Autonomous Smart Contracts**
✅ **Advanced patterns** and production security

You are ready to create innovative decentralized applications on Massa! 🚀

**Remember**: The blockchain is immutable. Always test rigorously before deploying to mainnet.

Good luck on your journey as a Massa blockchain developer! 💪`;

    console.log("📚 Creating comprehensive 5-module Massa course...");

    // ===================================================
    // BUILD QUIZZES (with default values)
    // ===================================================
    const quizzes = [];

    for (let i = 0; i < 5; i++) {
      const questionsWrapper = new Args();

      // Default question
      const optionsArgs = new Args().addString("A").addString("B");

      const questionArgs = new Args()
        .addU64(0n)
        .addString("default")
        .addU8(0n)
        .addU8(0n)
        .addU8(100n)
        .addString("default")
        .addU32(2n)
        .addUint8Array(optionsArgs.serialize());

      questionsWrapper.addUint8Array(questionArgs.serialize());

      const quizArgs = new Args()
        .addU64(0n)
        .addU32(1n)
        .addUint8Array(questionsWrapper.serialize())
        .addU8(50n)
        .addU64(0n)
        .addU8(3n);

      quizzes.push(quizArgs.serialize());
    }

    // ===================================================
    // BUILD MODULES
    // ===================================================
    const modules = [
      {
        title: "Introduction to Massa and Smart Contracts",
        description:
          "Discover Massa, its unique architecture and smart contract fundamentals",
        content: module1Content,
        duration: 25,
      },
      {
        title: "Writing Your First Smart Contract",
        description:
          "Configuration, development and deployment of your first smart contract",
        content: module2Content,
        duration: 30,
      },
      {
        title: "Storage and State Management",
        description: "Master key-value storage, serialization and optimization",
        content: module3Content,
        duration: 25,
      },
      {
        title: "Autonomous Smart Contracts and Deferred Calls",
        description:
          "Discover the revolution of smart contracts that execute automatically",
        content: module4Content,
        duration: 30,
      },
      {
        title: "Advanced Patterns and Best Practices",
        description:
          "MRC standards, security, optimization and production patterns",
        content: module5Content,
        duration: 30,
      },
    ];

    const modulesArgs = new Args().addU32(BigInt(modules.length));

    for (let i = 0; i < modules.length; i++) {
      const module = modules[i];

      const moduleArgs = new Args()
        .addU8(BigInt(i))
        .addString(module.title)
        .addString(module.description)
        .addString(module.content) // NEW: Markdown content
        .addString("https://miro.medium.com/0*EuvL1G41vHAf1dVo.png")
        .addU8(0n)
        .addU64(BigInt(module.duration))
        .addU64(0n)
        .addU8(1n)
        .addU8(50n)
        .addU8(3n)
        .addU32(0n)
        .addUint8Array(new Args().serialize());

      modulesArgs.addUint8Array(moduleArgs.serialize());
    }

    console.log(
      `✅ Created ${modules.length} modules with rich markdown content`
    );

    // ===================================================
    // BUILD QUIZZES WRAPPER
    // ===================================================
    const quizzesWrapper = new Args().addU32(BigInt(quizzes.length));
    for (const quiz of quizzes) {
      quizzesWrapper.addUint8Array(quiz);
    }

    // ===================================================
    // BUILD COURSE ARGS
    // ===================================================
    const args = new Args()
      .addString("Mastering Massa Smart Contracts: From Beginner to Expert")
      .addString(
        "Complete course on Massa smart contracts, AssemblyScript, and Autonomous Smart Contracts. Learn to build innovative decentralized applications on the fastest blockchain."
      )
      .addString("https://miro.medium.com/0*EuvL1G41vHAf1dVo.png")
      .addU8(0n) // Category: Smart Contracts
      .addU8(0n) // Level: Beginner
      .addU256(5_000_000_000n) // Price: 5 MAS
      .addUint8Array(modulesArgs.serialize())
      .addUint8Array(quizzesWrapper.serialize())
      .addString("QmMassaCertificateTemplate");

    console.log("📤 Submitting course to blockchain...");

    const contract = new SmartContract(provider, contractAddress);
    const operation = await contract.call("createCourse", args, {
      coins: 2_000_000_000n, // 2 MAS for storage
      fee: 100_000_000n,
      maxGas: 4_294_167_295n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`⏳ Transaction ID: ${operation.id}`);
    console.log("✅ Transaction finalized!");

    // Display events
    console.log("");
    const events = await operation.getFinalEvents();

    if (events && events.length > 0) {
      console.log("📋 Events emitted:");
      events.forEach((event, index) => {
        console.log(`  ${index + 1}. ${event.data}`);
      });
    } else {
      console.log("⚠️ No events emitted");
    }

    console.log("");
    console.log("✅ Comprehensive Massa course created successfully!");
    console.log("📚 Course: Mastering Massa Smart Contracts");
    console.log("📖 5 modules with professional markdown content");
    console.log("💰 Price: 5 MAS");
    console.log("🎓 Level: Beginner to Expert");
    console.log("");
    console.log("🎉 LearnChain is ready with high-quality Massa content!");
  } catch (error) {
    console.error("❌ Initialization failed:");
    console.error(error);
    process.exit(1);
  }
};

initContract()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
