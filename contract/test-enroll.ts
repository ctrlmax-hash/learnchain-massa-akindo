import {
  Account,
  Args,
  JsonRpcProvider,
  SmartContract,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testEnroll = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress =
    "AS12cxzRH7AgvunEuaD7nfqLgWxGJiz6YRUvYVpTQsyv6kuCk51ag";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🧪 Testing enrollInCourse function");
  console.log("");

  try {
    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);

    console.log(`💼 Account: ${account.address}`);
    console.log(`📡 Network: ${networkUrl}`);
    console.log(`📋 Contract: ${contractAddress}`);
    console.log("");

    // Test with course ID 2 (the complete course we just created)
    const courseId = 1n;
    console.log(`🎓 Attempting to enroll in course ID: ${courseId}`);
    console.log("");

    // First, let's get the course info
    console.log("Step 1: Fetching course information...");
    const contract = new SmartContract(provider, contractAddress);

    const courseInfoArgs = new Args().addU64(courseId);
    console.log("  Calling getCourseInfo...");

    const courseData = await provider.readSC({
      target: contractAddress,
      func: "getCourseInfo",
      parameter: courseInfoArgs.serialize(),
    });

    console.log("  ✅ Course data retrieved");
    console.log("");

    // Now try to enroll
    console.log("Step 2: Attempting enrollment...");
    const enrollArgs = new Args()
      .addU64(courseId)
      .addBool(false); // startImmediately - disabled to test basic enrollment

    console.log("  Transaction details:");
    console.log(`    - courseId: ${courseId}`);
    console.log(`    - startImmediately: false`);
    console.log(`    - coins: 30_000_000_000 (30 MAS for price 25 + fee)`);
    console.log(`    - fee: 100_000_000`);
    console.log("");

    console.log("  Submitting transaction...");
    const operation = await contract.call("enrollInCourse", enrollArgs, {
      coins: 30_000_000_000n, // 25 MAS price + 5% platform fee cushion
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  ⏳ Transaction ID: ${operation.id}`);
    console.log("");

    console.log("Step 3: Waiting for finalization...");
    await operation.waitFinalExecution();
    console.log("  ✅ Transaction finalized!");
    console.log("");

    const events = await operation.getFinalEvents();
    console.log("Step 4: Processing events...");
    if (events && events.length > 0) {
      console.log(`  📋 Events (${events.length}):`);
      events.forEach((event, i) => {
        console.log(`     ${i + 1}. ${event.data}`);
      });
    } else {
      console.log("  ⚠️  No events emitted");
    }

    console.log("");
    console.log("✅ Enrollment test completed successfully!");
  } catch (error) {
    console.error("");
    console.error("❌ Enrollment test failed!");
    console.error("Error details:");
    console.error(error);
    process.exit(1);
  }
};

testEnroll()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
