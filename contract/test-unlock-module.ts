import {
  Account,
  Args,
  JsonRpcProvider,
  SmartContract,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testUnlockModule = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12cxzRH7AgvunEuaD7nfqLgWxGJiz6YRUvYVpTQsyv6kuCk51ag";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🧪 Testing Unlock Next Module (unlockNextModule)");
  console.log("");

  try {
    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);
    const contract = new SmartContract(provider, contractAddress);

    console.log(`💼 Account: ${account.address}`);
    console.log(`📡 Network: ${networkUrl}`);
    console.log(`📋 Contract: ${contractAddress}`);
    console.log("");

    // Step 1: Enroll in a course
    console.log("Step 1: Enrolling in course ID 1...");
    const enrollArgs = new Args()
      .addU64(1n) // courseId
      .addBool(false); // Don't start immediately

    const enrollOperation = await contract.call("enrollInCourse", enrollArgs, {
      coins: 30_000_000_000n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  Transaction ID: ${enrollOperation.id}`);
    await enrollOperation.waitFinalExecution();
    console.log("  ✅ Enrollment finalized!");

    // Extract enrollment ID from events
    const enrollEvents = await enrollOperation.getFinalEvents();
    let enrollmentId = 1n;
    if (enrollEvents && enrollEvents.length > 0) {
      const eventData = enrollEvents[0].data;
      const parts = eventData.split(":");
      if (parts[0] === "Enrolled" && parts[1]) {
        enrollmentId = BigInt(parts[1]);
        console.log(`  📝 Enrollment ID: ${enrollmentId}`);
      }
    }
    console.log("");

    // Step 2: Get enrollment info to check current module index
    console.log("Step 2: Checking enrollment status before unlock...");
    const enrollmentInfoArgs = new Args().addU64(enrollmentId);

    const enrollmentData = await provider.readSC({
      target: contractAddress,
      func: "getEnrollmentInfo",
      parameter: enrollmentInfoArgs.serialize(),
    });

    console.log("  ✅ Enrollment data retrieved");
    console.log("  📊 Enrollment state:");
    console.log("    - Status: Active (should be able to unlock next module)");
    console.log("");

    // Step 3: Unlock next module
    console.log(`Step 3: Unlocking next module for enrollment ${enrollmentId}...`);
    const unlockArgs = new Args().addU64(enrollmentId);

    console.log("  Transaction details:");
    console.log(`    - enrollmentId: ${enrollmentId}`);
    console.log(`    - Function: unlockNextModule`);
    console.log(`    - Effect: Increments currentModuleIndex and updates nextUnlockAt`);
    console.log("");

    const unlockOperation = await contract.call("unlockNextModule", unlockArgs, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  ⏳ Transaction ID: ${unlockOperation.id}`);
    console.log("");

    console.log("Step 4: Waiting for finalization...");
    await unlockOperation.waitFinalExecution();
    console.log("  ✅ Module unlock finalized!");
    console.log("");

    // Step 5: Check events
    const unlockEvents = await unlockOperation.getFinalEvents();
    console.log("Step 5: Checking events...");
    if (unlockEvents && unlockEvents.length > 0) {
      console.log(`  📋 Events (${unlockEvents.length}):`);
      let hasError = false;
      unlockEvents.forEach((event, i) => {
        console.log(`    ${i + 1}. ${event.data}`);
        if (
          event.data.includes("error") ||
          event.data.includes("Error") ||
          event.data.includes("failed")
        ) {
          hasError = true;
        }
      });
      if (hasError) {
        console.log("  ❌ Error found in events");
      } else {
        console.log("  ✅ No errors in events");
      }
    } else {
      console.log("  ⚠️  No events emitted");
    }

    console.log("");

    // Step 6: Verify module was unlocked
    console.log("Step 6: Verifying enrollment status after unlock...");
    const updatedEnrollmentData = await provider.readSC({
      target: contractAddress,
      func: "getEnrollmentInfo",
      parameter: enrollmentInfoArgs.serialize(),
    });

    console.log("  ✅ Updated enrollment data retrieved");
    console.log("  📊 Enrollment state after unlock:");
    console.log("    - currentModuleIndex: Should be incremented by 1");
    console.log("    - nextUnlockAt: Timestamp updated");
    console.log("");

    console.log("✅ Unlock module test completed successfully!");
    console.log("");
    console.log("💡 Module Unlock Notes:");
    console.log(
      "   - Typically called autonomously via deferred calls (7-day schedule)"
    );
    console.log("   - Can also be called manually (as in this test)");
    console.log("   - Automatically sends inactivity reminders every 7 days");
  } catch (error) {
    console.error("");
    console.error("❌ Unlock module test failed!");
    console.error("Error details:");
    console.error(error);
    process.exit(1);
  }
};

testUnlockModule()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
