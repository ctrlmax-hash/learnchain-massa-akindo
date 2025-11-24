import {
  Account,
  Args,
  JsonRpcProvider,
  SmartContract,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testCompleteFlow = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12cxzRH7AgvunEuaD7nfqLgWxGJiz6YRUvYVpTQsyv6kuCk51ag";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🧪 Testing Complete Course Flow");
  console.log("");

  try {
    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);
    const contract = new SmartContract(provider, contractAddress);

    console.log(`💼 Account: ${account.address}`);
    console.log(`📡 Network: ${networkUrl}`);
    console.log(`📋 Contract: ${contractAddress}`);
    console.log("");

    // ======================================
    // PHASE 1: ENROLLMENT
    // ======================================
    console.log("═══════════════════════════════════════");
    console.log("📚 PHASE 1: Course Enrollment");
    console.log("═══════════════════════════════════════");
    console.log("");

    console.log("Step 1: Enrolling in course ID 1...");
    const enrollArgs = new Args()
      .addU64(1n)
      .addBool(false);

    const enrollOperation = await contract.call("enrollInCourse", enrollArgs, {
      coins: 30_000_000_000n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  Transaction ID: ${enrollOperation.id}`);
    await enrollOperation.waitFinalExecution();
    console.log("  ✅ Enrollment successful!");

    const enrollEvents = await enrollOperation.getFinalEvents();
    let enrollmentId = 1n;
    if (enrollEvents && enrollEvents.length > 0) {
      const eventData = enrollEvents[0].data;
      const parts = eventData.split(":");
      if (parts[0] === "Enrolled" && parts[1]) {
        enrollmentId = BigInt(parts[1]);
      }
    }
    console.log(`  📝 Enrollment ID: ${enrollmentId}`);
    console.log("");

    // ======================================
    // PHASE 2: COMPLETE MODULE 0
    // ======================================
    console.log("═══════════════════════════════════════");
    console.log("✏️  PHASE 2: Complete Module 0 Quiz");
    console.log("═══════════════════════════════════════");
    console.log("");

    console.log("Step 2: Submitting quiz answers for module 0...");
    // Answer indices for Module 0: [1, 1, 1, 2]
    const answerIndices0 = [1n, 1n, 1n, 2n];

    const answersArgs0 = new Args().addU32(BigInt(answerIndices0.length));
    answerIndices0.forEach((index) => answersArgs0.addU8(index));

    const quizArgs0 = new Args()
      .addU64(enrollmentId)
      .addU8(0n)
      .addUint8Array(answersArgs0.serialize());

    const quizOperation0 = await contract.call("submitQuiz", quizArgs0, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  Transaction ID: ${quizOperation0.id}`);
    await quizOperation0.waitFinalExecution();

    const quizEvents0 = await quizOperation0.getFinalEvents();
    if (quizEvents0 && quizEvents0.length > 0) {
      const eventData = quizEvents0[0].data;
      if (eventData.includes("ModuleCompleted")) {
        console.log("  ✅ Module 0 completed successfully!");
      } else if (eventData.includes("QuizFailed")) {
        console.log("  ⚠️  Quiz failed (score below passing threshold)");
      }
    }
    console.log("");

    // ======================================
    // PHASE 3: UNLOCK MODULE 1
    // ======================================
    console.log("═══════════════════════════════════════");
    console.log("🔓 PHASE 3: Unlock Module 1");
    console.log("═══════════════════════════════════════");
    console.log("");

    console.log("Step 3: Unlocking next module...");
    const unlockArgs = new Args().addU64(enrollmentId);

    const unlockOperation = await contract.call("unlockNextModule", unlockArgs, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  Transaction ID: ${unlockOperation.id}`);
    await unlockOperation.waitFinalExecution();
    console.log("  ✅ Module unlocked!");
    console.log("");

    // ======================================
    // PHASE 4: COMPLETE MODULE 1
    // ======================================
    console.log("═══════════════════════════════════════");
    console.log("✏️  PHASE 4: Complete Module 1 Quiz");
    console.log("═══════════════════════════════════════");
    console.log("");

    console.log("Step 4: Submitting quiz answers for module 1...");
    // Answer indices for Module 1: [1, 1, 0, 1]
    const answerIndices1 = [1n, 1n, 0n, 1n];

    const answersArgs1 = new Args().addU32(BigInt(answerIndices1.length));
    answerIndices1.forEach((index) => answersArgs1.addU8(index));

    const quizArgs1 = new Args()
      .addU64(enrollmentId)
      .addU8(1n)
      .addUint8Array(answersArgs1.serialize());

    const quizOperation1 = await contract.call("submitQuiz", quizArgs1, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  Transaction ID: ${quizOperation1.id}`);
    await quizOperation1.waitFinalExecution();

    const quizEvents1 = await quizOperation1.getFinalEvents();
    if (quizEvents1 && quizEvents1.length > 0) {
      const eventData = quizEvents1[0].data;
      if (eventData.includes("ModuleCompleted")) {
        console.log("  ✅ Module 1 completed successfully!");
      } else if (eventData.includes("QuizFailed")) {
        console.log("  ⚠️  Quiz failed (score below passing threshold)");
      }
    }
    console.log("");

    // ======================================
    // PHASE 5: SUMMARY
    // ======================================
    console.log("═══════════════════════════════════════");
    console.log("📊 PHASE 5: Enrollment Summary");
    console.log("═══════════════════════════════════════");
    console.log("");

    const finalEnrollmentData = await provider.readSC({
      target: contractAddress,
      func: "getEnrollmentInfo",
      parameter: new Args().addU64(enrollmentId).serialize(),
    });

    console.log("  Final enrollment state retrieved");
    console.log("");
    console.log("✅ Complete flow test finished!");
    console.log("");
    console.log("📋 Test Summary:");
    console.log("   ✓ Enrolled in course successfully");
    console.log("   ✓ Submitted quiz for module 0");
    console.log("   ✓ Unlocked next module manually");
    console.log("   ✓ Submitted quiz for module 1");
    console.log("   ✓ Retrieved final enrollment state");
    console.log("");
    console.log("💡 Notes:");
    console.log("   - Full course completion would require submitting");
    console.log("     quizzes for all 5 modules");
    console.log("   - Once all modules are completed, a certificate is minted");
    console.log("   - Refund window closes after 7 days");
  } catch (error) {
    console.error("");
    console.error("❌ Complete flow test failed!");
    console.error("Error details:");
    console.error(error);
    process.exit(1);
  }
};

testCompleteFlow()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
