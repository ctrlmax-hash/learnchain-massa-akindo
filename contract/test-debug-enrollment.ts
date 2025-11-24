import { JsonRpcProvider, Args } from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const CONTRACT_ADDRESS = "AS12FBse6ou2cjPcLmuNHJ6yVWpojt66ogJgeYzBCbc71tJJSvEcP";

async function debugEnrollmentStorage() {
  try {
    const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
    if (!networkUrl) {
      throw new Error("JSON_RPC_URL_PUBLIC not found in .env");
    }

    const provider = JsonRpcProvider.fromRPCUrl(networkUrl);

    console.log("\n🔍 Starting Enrollment Storage Debug");
    console.log("=".repeat(60));
    console.log(`📡 Contract: ${CONTRACT_ADDRESS}`);
    console.log(`📡 Network: ${networkUrl}`);
    console.log();

    // Test 1: Get enrollment counter
    console.log("📊 Test 1: Get Enrollment Counter");
    console.log("-".repeat(60));
    try {
      const counterResult = await provider.readSC({
        target: CONTRACT_ADDRESS,
        func: "debugGetEnrollmentCounter",
        parameter: new Args().serialize(),
      });

      if (counterResult.info?.error) {
        console.log(`❌ Error: ${counterResult.info.error}`);
      } else {
        const counterArgs = new Args(counterResult.value);
        const counter = counterArgs.nextU64();
        console.log(`✅ Current enrollment counter: ${counter}`);
      }
    } catch (error: any) {
      console.log(`❌ Error getting counter: ${error.message}`);
    }
    console.log();

    // Test 2: List all enrollment keys
    console.log("📋 Test 2: List All Enrollment Keys");
    console.log("-".repeat(60));
    try {
      const listResult = await provider.readSC({
        target: CONTRACT_ADDRESS,
        func: "debugListEnrollmentKeys",
        parameter: new Args().serialize(),
      });

      if (listResult.info?.error) {
        console.log(`❌ Error: ${listResult.info.error}`);
      } else {
        const listArgs = new Args(listResult.value);
        const count = listArgs.nextU32();
        console.log(`✅ Found ${count} enrollments in storage:`);

        const enrollmentIds: bigint[] = [];
        for (let i = 0; i < count; i++) {
          const id = listArgs.nextU64();
          enrollmentIds.push(id);
          console.log(`   - Enrollment ID: ${id}`);
        }

        if (count === 0) {
          console.log("⚠️  WARNING: No enrollments found in storage!");
          console.log("   This explains why getEnrollmentInfo fails.");
        }
      }
    } catch (error: any) {
      console.log(`❌ Error listing keys: ${error.message}`);
    }
    console.log();

    // Test 3: Check if specific enrollment IDs exist
    console.log("🔎 Test 3: Check Specific Enrollment IDs");
    console.log("-".repeat(60));

    const testIds = [1n, 2n, 3n];
    for (const enrollmentId of testIds) {
      try {
        const existsResult = await provider.readSC({
          target: CONTRACT_ADDRESS,
          func: "debugEnrollmentExists",
          parameter: new Args().addU64(enrollmentId).serialize(),
        });

        if (existsResult.info?.error) {
          console.log(`❌ Enrollment ${enrollmentId}: ERROR - ${existsResult.info.error}`);
        } else {
          const resultArgs = new Args(existsResult.value);
          const exists = resultArgs.nextBool();

          if (exists) {
            console.log(`✅ Enrollment ${enrollmentId}: EXISTS`);
          } else {
            console.log(`❌ Enrollment ${enrollmentId}: NOT FOUND`);
          }
        }
      } catch (error: any) {
        console.log(`❌ Enrollment ${enrollmentId}: ERROR - ${error.message}`);
      }
    }
    console.log();

    // Test 4: Try to get enrollment info (will fail if doesn't exist)
    console.log("📖 Test 4: Try to Get Enrollment Info");
    console.log("-".repeat(60));

    try {
      const infoResult = await provider.readSC({
        target: CONTRACT_ADDRESS,
        func: "getEnrollmentInfo",
        parameter: new Args().addU64(1n).serialize(),
      });

      if (infoResult.info?.error) {
        console.log(`❌ Failed to get enrollment info: ${infoResult.info.error}`);
        if (infoResult.info.error.includes("unreachable")) {
          console.log(`   ⚠️  This confirms the enrollment doesn't exist in storage!`);
        }
      } else {
        console.log(`✅ Successfully retrieved enrollment info`);
        console.log(`   Return value length: ${infoResult.value.length} bytes`);
      }
    } catch (error: any) {
      console.log(`❌ Failed to get enrollment info: ${error.message}`);
    }
    console.log();

    console.log("=" .repeat(60));
    console.log("🏁 Debug Complete");
    console.log();
    console.log("📝 Summary:");
    console.log("If no enrollments are found, the issue is:");
    console.log("  1. New contract was deployed (storage is empty)");
    console.log("  2. Need to enroll in courses again on new contract");
    console.log("  3. Old enrollments are on the previous contract address");

  } catch (error: any) {
    console.error("❌ Debug script error:", error);
  }
}

// Run the debug
debugEnrollmentStorage();
