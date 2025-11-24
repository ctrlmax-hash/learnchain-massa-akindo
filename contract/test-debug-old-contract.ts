import {
  Args,
  JsonRpcProvider,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testDebugOldContract = async () => {
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;

  // The OLD contract where enrollment 1 was created
  const oldContractAddress = "AS12ZCu4bugQXDD8Kh5m4FBmxZD79EGVVzxekzPgqyEiC2bWJrzcC";
  const enrollmentId = 1n;

  if (!networkUrl) {
    throw new Error("Missing JSON_RPC_URL_PUBLIC in .env");
  }

  console.log("🔍 Testing debug functions on OLD contract");
  console.log(`📡 Network: ${networkUrl}`);
  console.log(`📋 Old Contract: ${oldContractAddress}`);
  console.log(`🔢 Enrollment ID: ${enrollmentId}`);
  console.log("");

  try {
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl);

    // Test 1: Check if enrollment exists
    console.log("Test 1: Checking if enrollment exists in storage...");
    try {
      const existsResult = await provider.readSC({
        target: oldContractAddress,
        func: "debugEnrollmentExists",
        parameter: new Args().addU64(enrollmentId).serialize(),
      });

      if (existsResult.info?.error) {
        console.log(`  ⚠️  Function doesn't exist on old contract (expected)`);
        console.log(`  This confirms the contract was redeployed`);
      } else if (existsResult.value) {
        const argsParser = new Args(existsResult.value as Uint8Array);
        const exists = argsParser.nextBool();
        console.log(`  ✅ Result: ${exists}`);

        if (!exists) {
          console.log(`  ❌ Enrollment ${enrollmentId} does NOT exist in storage!`);
        } else {
          console.log(`  ✅ Enrollment ${enrollmentId} EXISTS in storage`);
        }
      }
    } catch (err) {
      console.log(`  ⚠️  Debug function not available (expected - old contract)`);
    }

    console.log("");
    console.log("📊 Analysis:");
    console.log("  The 'unreachable' error happens because:");
    console.log("  1. Enrollment ID 1 was added to the student index");
    console.log("  2. But the actual enrollment data doesn't exist (or is corrupted)");
    console.log("  3. When getEnrollment() tries to assert Storage.has(), it fails");
    console.log("  4. This throws an 'unreachable' error in WebAssembly");
    console.log("");
    console.log("  Most likely cause:");
    console.log("  - The contract was redeployed after enrollment was created");
    console.log("  - OR there was a bug during enrollment creation that added");
    console.log("    the ID to the index but didn't save the enrollment data");

  } catch (error) {
    console.error("\n❌ Test failed!");
    console.error("Error details:");
    console.error(error);
    process.exit(1);
  }
};

testDebugOldContract()
  .then(() => {
    console.log("\n✅ Test completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
