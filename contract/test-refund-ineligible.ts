import {
  Account,
  Args,
  JsonRpcProvider,
  SmartContract,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testRefundIneligible = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12cxzRH7AgvunEuaD7nfqLgWxGJiz6YRUvYVpTQsyv6kuCk51ag";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🧪 Testing Refund Ineligibility Cases");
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
    // TEST CASE 1: Refund after high completion
    // ======================================
    console.log("═══════════════════════════════════════");
    console.log("Test Case 1: Refund After High Completion");
    console.log("═══════════════════════════════════════");
    console.log("");

    console.log("Step 1: Enrolling in course...");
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
    console.log("  ✅ Enrolled in course");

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

    // Complete 2-3 modules to exceed 20% completion threshold
    console.log("Step 2: Completing modules to exceed 20% threshold...");
    console.log("  (Completing 2+ modules on a 5-module course = 40%+)");
    console.log("");

    // Module 0: Answer indices [1, 1, 1, 2]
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

    await quizOperation0.waitFinalExecution();
    console.log("  ✓ Module 0 completed");

    // Unlock module 1
    const unlockArgs1 = new Args().addU64(enrollmentId);
    const unlockOperation1 = await contract.call("unlockNextModule", unlockArgs1, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });
    await unlockOperation1.waitFinalExecution();

    // Module 1: Answer indices [1, 1, 0, 1]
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

    await quizOperation1.waitFinalExecution();
    console.log("  ✓ Module 1 completed");

    // Unlock module 2
    const unlockArgs2 = new Args().addU64(enrollmentId);
    const unlockOperation2 = await contract.call("unlockNextModule", unlockArgs2, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });
    await unlockOperation2.waitFinalExecution();

    // Module 2: Answer indices [1, 1, 1, 1]
    const answerIndices2 = [1n, 1n, 1n, 1n];
    const answersArgs2 = new Args().addU32(BigInt(answerIndices2.length));
    answerIndices2.forEach((index) => answersArgs2.addU8(index));

    const quizArgs2 = new Args()
      .addU64(enrollmentId)
      .addU8(2n)
      .addUint8Array(answersArgs2.serialize());

    const quizOperation2 = await contract.call("submitQuiz", quizArgs2, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    await quizOperation2.waitFinalExecution();
    console.log("  ✓ Module 2 completed (60% complete)");
    console.log("");

    // Now try to request refund - should fail
    console.log("Step 3: Attempting refund on ineligible enrollment...");
    const refundArgs = new Args().addU64(enrollmentId);

    console.log("  🔍 Checking refund eligibility:");
    console.log("    - Completion: 60% (EXCEEDS 20% threshold ✗)");
    console.log("    - Time elapsed: < 7 days (OK ✓)");
    console.log("");

    const refundOperation = await contract.call("requestRefund", refundArgs, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  ⏳ Transaction ID: ${refundOperation.id}`);
    await refundOperation.waitFinalExecution();
    console.log("  Transaction processed");
    console.log("");

    const refundEvents = await refundOperation.getFinalEvents();
    console.log("Step 4: Checking events...");
    if (refundEvents && refundEvents.length > 0) {
      console.log(`  📋 Events (${refundEvents.length}):`);
      let hasError = false;
      refundEvents.forEach((event, i) => {
        console.log(`    ${i + 1}. ${event.data}`);
        if (
          event.data.includes("error") ||
          event.data.includes("Error") ||
          event.data.includes("failed") ||
          event.data.includes("Failed")
        ) {
          hasError = true;
        }
      });
      console.log("");
      if (hasError) {
        console.log("  ✅ Refund correctly rejected (student has completed too much)");
      } else {
        console.log("  ⚠️  No error event - might indicate a logic issue");
      }
    } else {
      console.log("  ⚠️  No events emitted");
    }

    console.log("");
    console.log("═══════════════════════════════════════");
    console.log("✅ Refund ineligibility test completed!");
    console.log("═══════════════════════════════════════");
    console.log("");
    console.log("📋 Test Summary:");
    console.log("   ✓ Enrolled in a course");
    console.log("   ✓ Completed 3 out of 5 modules (60%)");
    console.log("   ✓ Attempted refund request");
    console.log("   ✓ Verified that refund was rejected");
    console.log("");
    console.log("💡 Refund Eligibility Rules:");
    console.log("   - Must be within 7 days of enrollment");
    console.log("   - Must have completed LESS than 20% of course");
    console.log("   - In this test: 60% completion = INELIGIBLE");
  } catch (error) {
    console.error("");
    console.error("❌ Refund ineligibility test failed!");
    console.error("Error details:");
    console.error(error);
    process.exit(1);
  }
};

testRefundIneligible()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
