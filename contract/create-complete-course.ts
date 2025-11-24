import {
  Account,
  Args,
  JsonRpcProvider,
  SmartContract,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

interface QuestionDef {
  text: string;
  options: string[];
  points: number;
  explanation: string;
}

interface ModuleDef {
  title: string;
  description: string;
  contentType: number;
  duration: number;
  questions: QuestionDef[];
  passingScore: number;
  maxAttempts: number;
}

const createCompleteCourse = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress =
    "AS1236Gw3oez1tbWKgiWRKUihKGFgeyj55v7c7vGo81mjeHMHEbpU";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🎓 Creating Complete LearnChain Course");
  console.log(`📡 Network: ${networkUrl}`);
  console.log("");

  try {
    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);

    console.log(`💼 Creating course from: ${account.address}`);
    console.log("");

    // Define course modules
    const modules: ModuleDef[] = [
      {
        title: "Introduction to Massa",
        description: "Learn the basics of Massa blockchain and its unique features",
        contentType: 0, // Video
        duration: 45,
        passingScore: 70,
        maxAttempts: 3,
        questions: [
          {
            text: "What is Massa blockchain?",
            options: [
              "A cryptocurrency",
              "A decentralized blockchain with high throughput",
              "A programming language",
              "A database system",
            ],
            points: 25,
            explanation: "Massa is a decentralized blockchain designed for high performance",
          },
          {
            text: "What is the consensus mechanism used by Massa?",
            options: [
              "Proof of Work",
              "Proof of Stake with Nakamoto consensus",
              "Proof of Authority",
              "Delegated Proof of Stake",
            ],
            points: 25,
            explanation: "Massa uses Proof of Stake with Nakamoto consensus for security",
          },
          {
            text: "What is the target block time for Massa?",
            options: ["10 seconds", "5 seconds", "1 second", "30 seconds"],
            points: 25,
            explanation: "Massa targets very fast block times for high throughput",
          },
          {
            text: "How many shards can Massa have?",
            options: ["1", "10", "32", "64"],
            points: 25,
            explanation: "Massa supports multiple shards for scalability",
          },
        ],
      },
      {
        title: "Smart Contract Basics",
        description: "Introduction to writing smart contracts on Massa using AssemblyScript",
        contentType: 0, // Video
        duration: 60,
        passingScore: 70,
        maxAttempts: 3,
        questions: [
          {
            text: "What language does Massa use for smart contracts?",
            options: ["Solidity", "AssemblyScript", "Rust", "Go"],
            points: 25,
            explanation: "Massa smart contracts are written in AssemblyScript",
          },
          {
            text: "What is the purpose of the 'export' keyword in Massa contracts?",
            options: [
              "To export data to files",
              "To make functions callable externally",
              "To export variables globally",
              "To create new modules",
            ],
            points: 25,
            explanation: "Export makes contract functions accessible via external calls",
          },
          {
            text: "How do you read storage in a Massa smart contract?",
            options: [
              "Using the Storage.get() method",
              "Using the Database.read() method",
              "Using the Cache.get() method",
              "Using the Memory.read() method",
            ],
            points: 25,
            explanation: "Storage.get() is used to read persistent data from the blockchain",
          },
          {
            text: "What is Context in Massa contracts used for?",
            options: [
              "Managing memory allocation",
              "Accessing blockchain information like caller, timestamp, etc",
              "Storing temporary data",
              "Logging messages",
            ],
            points: 25,
            explanation: "Context provides access to blockchain state and execution environment",
          },
        ],
      },
      {
        title: "Storage and State Management",
        description: "Master persistent storage and state management in smart contracts",
        contentType: 0, // Video
        duration: 50,
        passingScore: 70,
        maxAttempts: 3,
        questions: [
          {
            text: "What is the primary storage mechanism in Massa contracts?",
            options: [
              "RAM cache",
              "Ledger-based key-value store",
              "JSON database",
              "SQL tables",
            ],
            points: 25,
            explanation: "Massa uses a distributed ledger-based key-value storage system",
          },
          {
            text: "How are storage keys typically constructed in Massa?",
            options: [
              "Using random identifiers",
              "Using prefixes and identifiers as byte arrays",
              "Using auto-incrementing integers",
              "Using hash values only",
            ],
            points: 25,
            explanation: "Keys use meaningful prefixes combined with data identifiers",
          },
          {
            text: "What happens to storage data after a contract execution?",
            options: [
              "It is deleted automatically",
              "It persists on the blockchain permanently",
              "It is cached temporarily",
              "It requires manual confirmation",
            ],
            points: 25,
            explanation: "Storage data is persistent and part of the immutable blockchain ledger",
          },
          {
            text: "How do you efficiently store large data structures?",
            options: [
              "Store everything in a single key",
              "Serialize and split across multiple keys with proper prefixing",
              "Use temporary cache only",
              "Store only in memory",
            ],
            points: 25,
            explanation: "Large data should be serialized and split efficiently across keys",
          },
        ],
      },
      {
        title: "Advanced Patterns and Security",
        description: "Learn advanced patterns, security best practices, and optimization techniques",
        contentType: 0, // Video
        duration: 75,
        passingScore: 70,
        maxAttempts: 3,
        questions: [
          {
            text: "What is a critical security consideration in smart contracts?",
            options: [
              "Making functions public",
              "Validating and authorizing all inputs and state changes",
              "Using unlimited gas",
              "Storing sensitive data in plain text",
            ],
            points: 25,
            explanation: "Input validation and proper authorization are essential for security",
          },
          {
            text: "How can you prevent unauthorized access in smart contracts?",
            options: [
              "Using comments to hide sensitive code",
              "Checking caller identity with Context.caller()",
              "Encrypting all data",
              "Limiting contract size",
            ],
            points: 25,
            explanation: "Access control through caller verification prevents unauthorized changes",
          },
          {
            text: "What is the purpose of events in smart contracts?",
            options: [
              "To store data permanently",
              "To emit information about important state changes",
              "To execute code periodically",
              "To manage memory efficiently",
            ],
            points: 25,
            explanation: "Events emit logs that are important for monitoring and transparency",
          },
          {
            text: "How should you handle errors in smart contracts?",
            options: [
              "Ignore them silently",
              "Use assertions and clear error messages",
              "Continue execution after errors",
              "Crash the entire contract",
            ],
            points: 25,
            explanation: "Proper error handling with assertions prevents invalid state changes",
          },
        ],
      },
      {
        title: "Building a Complete dApp",
        description: "Capstone project: Design and implement a complete decentralized application on Massa",
        contentType: 2, // Interactive
        duration: 120,
        passingScore: 80,
        maxAttempts: 5,
        questions: [
          {
            text: "What are the key components of a dApp on Massa?",
            options: [
              "Smart contract only",
              "Smart contract, frontend, and data storage layer",
              "Database only",
              "Web server only",
            ],
            points: 25,
            explanation: "A dApp requires contract logic, user interface, and persistent storage",
          },
          {
            text: "How do you interact with a smart contract from a frontend?",
            options: [
              "Direct file access",
              "Using RPC calls to submit transactions and read state",
              "Using HTTP requests to a central server",
              "Using WebSockets only",
            ],
            points: 25,
            explanation: "Frontend communicates via JSON-RPC protocol with the blockchain",
          },
          {
            text: "What should you test before deploying a dApp?",
            options: [
              "Only the user interface",
              "Contract logic, state transitions, security, and edge cases",
              "Nothing, deploy immediately",
              "Only storage writes",
            ],
            points: 25,
            explanation: "Comprehensive testing prevents costly errors and security issues",
          },
          {
            text: "What is gas optimization in the context of smart contracts?",
            options: [
              "Using more features",
              "Minimizing computation and storage operations",
              "Writing longer code",
              "Using recursion extensively",
            ],
            points: 25,
            explanation: "Gas efficiency reduces costs and improves contract performance",
          },
        ],
      },
    ];

    // Build all modules
    const modulesData = new Args();

    for (const moduleDef of modules) {
      // Build questions for this module
      const questionsData = new Args();

      for (let qIndex = 0; qIndex < moduleDef.questions.length; qIndex++) {
        const question = moduleDef.questions[qIndex];
        // Build options
        const optionsData = new Args();
        for (const option of question.options) {
          optionsData.addString(option);
        }

        // Define correct answer indices for each question
        let correctAnswerIndex = 0;
        if (moduleDef.title === "Introduction to Massa") {
          // Module 0 answers
          if (qIndex === 0) correctAnswerIndex = 1; // "A decentralized blockchain with high throughput"
          else if (qIndex === 1) correctAnswerIndex = 1; // "Proof of Stake with Nakamoto consensus"
          else if (qIndex === 2) correctAnswerIndex = 1; // "5 seconds"
          else if (qIndex === 3) correctAnswerIndex = 2; // "32"
        } else if (moduleDef.title === "Smart Contract Basics") {
          // Module 1 answers
          if (qIndex === 0) correctAnswerIndex = 1; // "AssemblyScript"
          else if (qIndex === 1) correctAnswerIndex = 1; // "To make functions callable externally"
          else if (qIndex === 2) correctAnswerIndex = 0; // "Using the Storage.get() method"
          else if (qIndex === 3) correctAnswerIndex = 1; // "Accessing blockchain information..."
        } else if (moduleDef.title === "Storage and State Management") {
          // Module 2 answers
          if (qIndex === 0) correctAnswerIndex = 1; // "Ledger-based key-value store"
          else if (qIndex === 1) correctAnswerIndex = 1; // "Using prefixes and identifiers..."
          else if (qIndex === 2) correctAnswerIndex = 1; // "It persists on the blockchain permanently"
          else if (qIndex === 3) correctAnswerIndex = 1; // "Serialize and split across multiple keys..."
        } else if (moduleDef.title === "Advanced Patterns and Security") {
          // Module 3 answers
          if (qIndex === 0) correctAnswerIndex = 0; // "Using the emit() function"
          else if (qIndex === 1) correctAnswerIndex = 0; // "Rate limiting and input validation"
          else if (qIndex === 2) correctAnswerIndex = 0; // "Using cryptographic hashing and signatures"
          else if (qIndex === 3) correctAnswerIndex = 1; // "Gas efficiency reduces costs..."
        } else if (moduleDef.title === "Building a Complete dApp") {
          // Module 4 answers
          if (qIndex === 0) correctAnswerIndex = 1; // "The combination of smart contract..."
          else if (qIndex === 1) correctAnswerIndex = 1; // "Testing smart contracts thoroughly"
          else if (qIndex === 2) correctAnswerIndex = 2; // "Use events to communicate state changes"
          else if (qIndex === 3) correctAnswerIndex = 1; // "Integrated testing and security audits"
        }

        // Build question
        const questionData = new Args()
          .addU64(0n) // questionId
          .addString(question.text)
          .addU8(0n) // QuestionType.MultipleChoice
          .addU8(correctAnswerIndex) // correctAnswerIndex
          .addU8(question.points) // points
          .addString(question.explanation)
          .addU32(question.options.length) // options count
          .addUint8Array(optionsData.serialize());

        questionsData.addUint8Array(questionData.serialize());
      }

      // Build quiz
      const quizData = new Args()
        .addU64(0n) // quizId
        .addU32(BigInt(moduleDef.questions.length))
        .addUint8Array(questionsData.serialize())
        .addU8(BigInt(moduleDef.passingScore))
        .addU64(0n) // timeLimit
        .addU8(BigInt(moduleDef.maxAttempts))
        .serialize();

      // Build module
      const moduleData = new Args()
        .addU8(0n) // moduleId
        .addString(moduleDef.title)
        .addString(moduleDef.description)
        .addString("") // contentHash
        .addU8(BigInt(moduleDef.contentType))
        .addU64(BigInt(moduleDef.duration))
        .addU64(0n) // unlockDelay
        .addUint8Array(quizData)
        .addU8(70n) // requiredScore
        .addU32(0n) // resources count
        .addUint8Array(new Args().serialize())
        .serialize();

      modulesData.addUint8Array(moduleData);
    }

    // Build course
    const courseName = "Complete Massa Blockchain Course";
    const courseDescription =
      "A comprehensive guide to building on Massa blockchain - from basics to advanced dApp development";

    // Create modules wrapper that includes count + all modules
    const modulesWrapper = new Args()
      .addU32(BigInt(modules.length));

    // Add all modules to the wrapper
    for (const moduleDef of modules) {
      // Rebuild module (already have moduleData in modulesData, but need to re-serialize properly)
      const questionsData = new Args();
      for (const question of moduleDef.questions) {
        const optionsData = new Args();
        for (const option of question.options) {
          optionsData.addString(option);
        }
        const questionData = new Args()
          .addU64(0n)
          .addString(question.text)
          .addU8(0n)
          .addString("")
          .addU8(BigInt(question.points))
          .addString(question.explanation)
          .addU32(BigInt(question.options.length))
          .addUint8Array(optionsData.serialize());
        questionsData.addUint8Array(questionData.serialize());
      }

      const quizData = new Args()
        .addU64(0n)
        .addU32(BigInt(moduleDef.questions.length))
        .addUint8Array(questionsData.serialize())
        .addU8(BigInt(moduleDef.passingScore))
        .addU64(0n)
        .addU8(BigInt(moduleDef.maxAttempts))
        .serialize();

      const moduleData = new Args()
        .addU8(0n)
        .addString(moduleDef.title)
        .addString(moduleDef.description)
        .addString("")
        .addU8(BigInt(moduleDef.contentType))
        .addU64(BigInt(moduleDef.duration))
        .addU64(0n)
        .addUint8Array(quizData)
        .addU8(70n)
        .addU32(0n)
        .addUint8Array(new Args().serialize())
        .serialize();

      modulesWrapper.addUint8Array(moduleData);
    }

    const args = new Args()
      .addString(courseName)
      .addString(courseDescription)
      .addString("") // imageHash
      .addU8(0n) // category: SmartContracts
      .addU8(0n) // level: Beginner
      .addU256(25_000_000_000n) // price: 25 MAS
      .addUint8Array(modulesWrapper.serialize()) // All modules wrapped together
      .addString("QmCompleteCourseHash");

    console.log("📤 Creating course with:");
    console.log(`  📚 ${modules.length} modules`);
    for (let i = 0; i < modules.length; i++) {
      console.log(`     ${i + 1}. ${modules[i].title} (${modules[i].questions.length} questions)`);
    }
    console.log(`  💰 Price: 25 MAS`);
    console.log("");

    const contract = new SmartContract(provider, contractAddress);
    const operation = await contract.call("createCourse", args, {
      coins: 2_000_000_000n,
      fee: 100_000_000n,
      maxGas: 4_294_167_295n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`⏳ Transaction ID: ${operation.id}`);
    console.log("✅ Transaction finalized!");
    console.log("");

    const events = await operation.getFinalEvents();
    if (events && events.length > 0) {
      console.log("📋 Events:");
      events.forEach((event, i) => {
        console.log(`  ${i + 1}. ${event.data}`);
      });
    }

    console.log("");
    console.log("✅ Complete course created successfully!");
    console.log("🎉 Ready for testing on the LearnChain platform!");
  } catch (error) {
    console.error("❌ Failed:", error);
    process.exit(1);
  }
};

createCompleteCourse()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
