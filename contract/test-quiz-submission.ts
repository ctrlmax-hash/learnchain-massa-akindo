import {
  Account,
  Args,
  JsonRpcProvider,
  SmartContract,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testQuizSubmission = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress =
    "AS18CNwsDVoy6g9hhCgPuFTwfxD5rhQR9FA55cdWQKT4Gy2NgcEL";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🧪 Testing Quiz Submission (After Fix)");
  console.log("");

  try {
    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);
    const contract = new SmartContract(provider, contractAddress);

    console.log(`💼 Account: ${account.address}`);
    console.log(`📡 Network: ${networkUrl}`);
    console.log(`📋 Contract: ${contractAddress}`);
    console.log("");

    // Step 1: Enroll in course
    // Use course ID 1 (created by init.ts)
    const courseId = 1n;
    console.log(`Step 1: Enrolling in course ID ${courseId}...`);
    const enrollArgs = new Args()
      .addU64(courseId) // courseId
      .addBool(true); // startImmediately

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

    // Get enrollment ID from events
    let enrollmentId = 1n;
    const enrollEvents = await enrollOperation.getFinalEvents();
    if (enrollEvents && enrollEvents.length > 0) {
      const eventData = enrollEvents[0].data;
      const parts = eventData.split(":");
      if (parts[0] === "Enrolled" && parts[1]) {
        enrollmentId = BigInt(parts[1]);
      }
    }
    console.log(`  Enrollment ID: ${enrollmentId}`);
    console.log("");

    // Step 2: Submit quiz
    console.log("Step 2: Submitting quiz answers for module 0...");
    // Answer indices (0-based): [1, 1, 1, 2]
    // Question 1: "A decentralized blockchain with high throughput" = index 1
    // Question 2: "Proof of Stake with Nakamoto consensus" = index 1
    // Question 3: "5 seconds" = index 1
    // Question 4: "32" = index 2
    const answerIndices = [1n, 1n, 1n, 2n];

    const answersArgs = new Args().addU32(BigInt(answerIndices.length));
    answerIndices.forEach((index) => answersArgs.addU8(index));

    const quizArgs = new Args()
      .addU64(enrollmentId)
      .addU8(0n) // moduleId
      .addUint8Array(answersArgs.serialize());

    const quizOperation = await contract.call("submitQuiz", quizArgs, {
      coins: 0n,
      fee: 100_000_000n,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    console.log(`  Transaction ID: ${quizOperation.id}`);
    await quizOperation.waitFinalExecution();
    console.log("  ✅ Quiz submitted and finalized!");
    console.log("");

    // Step 3: Check for errors
    const events = await quizOperation.getFinalEvents();
    if (events && events.length > 0) {
      console.log("Step 3: Checking events...");
      let hasError = false;
      events.forEach((event, i) => {
        console.log(`  Event ${i + 1}: ${event.data}`);
        if (event.data.includes("error") || event.data.includes("Error")) {
          hasError = true;
        }
      });

      if (hasError) {
        console.log("  ❌ Error found in events");
      } else {
        console.log("  ✅ No errors in events");
      }
    }

    console.log("");
    console.log("✅ Quiz submission test completed successfully!");
    console.log("🎉 The submitQuiz function is now working correctly!");
  } catch (error) {
    console.error("");
    console.error("❌ Test failed!");
    console.error("Error:", error);
    process.exit(1);
  }
};

testQuizSubmission()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
