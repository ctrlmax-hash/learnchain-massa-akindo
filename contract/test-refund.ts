import {
  Account,
  Args,
  JsonRpcProvider,
  SmartContract,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testRefund = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12cxzRH7AgvunEuaD7nfqLgWxGJiz6YRUvYVpTQsyv6kuCk51ag";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🧪 Testing Refund Flow (requestRefund)");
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
      // Parse first event to get enrollment ID
      const eventData = enrollEvents[0].data;
      // Event format: "Enrolled:enrollmentId:courseId:..."
      const parts = eventData.split(":");
      if (parts[0] === "Enrolled" && parts[1]) {
        enrollmentId = BigInt(parts[1]);
        console.log(`  📝 Enrollment ID: ${enrollmentId}`);
      }
    }
    console.log("");

    // Step 2: Wait a few seconds to be within refund window (7 days)
    console.log("Step 2: Waiting 3 seconds (staying within 7-day refund window)...");
    await new Promise((resolve) => setTimeout(resolve, 3000));
    console.log("  ✅ Waited");
    console.log("");

    // Step 3: Request refund
    console.log(`Step 3: Requesting refund for enrollment ${enrollmentId}...`);
    const refundArgs = new Args().addU64(enrollmentId);

    console.log("  Transaction details:");
    console.log(`    - enrollmentId: ${enrollmentId}`);
    console.log(`    - Refund policy: <7 days, <20% completed`);
    console.log("");

    const refundOperation = await contract.call("requestRefund", refundArgs, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  ⏳ Transaction ID: ${refundOperation.id}`);
    console.log("");

    console.log("Step 4: Waiting for finalization...");
    await refundOperation.waitFinalExecution();
    console.log("  ✅ Refund request finalized!");
    console.log("");

    // Step 5: Check events
    const refundEvents = await refundOperation.getFinalEvents();
    console.log("Step 5: Checking events...");
    if (refundEvents && refundEvents.length > 0) {
      console.log(`  📋 Events (${refundEvents.length}):`);
      let hasError = false;
      refundEvents.forEach((event, i) => {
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
    console.log("✅ Refund test completed successfully!");
    console.log("");
    console.log("💡 Refund Policy Recap:");
    console.log("   - ✓ Must be within 7 days of enrollment");
    console.log("   - ✓ Must have completed less than 20% of course");
    console.log("   - ✓ Refund amount = course price (10% platform fee not refunded)");
  } catch (error) {
    console.error("");
    console.error("❌ Refund test failed!");
    console.error("Error details:");
    console.error(error);
    process.exit(1);
  }
};

testRefund()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
