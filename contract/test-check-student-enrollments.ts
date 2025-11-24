import {
  Account,
  Args,
  JsonRpcProvider,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testCheckStudentEnrollments = async () => {
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12ZCu4bugQXDD8Kh5m4FBmxZD79EGVVzxekzPgqyEiC2bWJrzcC";

  // The student address from the event log
  const studentAddress = "AU1evxqL3ECRy3Lu5TWgxnJiHeth5gBqyBST2kZGqGQvxfXQcWzV";

  if (!networkUrl) {
    throw new Error("Missing JSON_RPC_URL_PUBLIC in .env");
  }

  console.log("🔍 Checking student enrollments");
  console.log(`📡 Network: ${networkUrl}`);
  console.log(`📋 Contract: ${contractAddress}`);
  console.log(`👤 Student: ${studentAddress}`);
  console.log("");

  try {
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl);

    console.log("Calling getStudentCourses...");
    const result = await provider.readSC({
      target: contractAddress,
      func: "getStudentCourses",
      parameter: new Args().addString(studentAddress).serialize(),
    });

    console.log("\n📊 Full result object:");
    console.log(JSON.stringify(result, null, 2));

    if (result.info?.error) {
      console.log("\n❌ Error in result.info.error:");
      console.log(result.info.error);
      return;
    }

    if (!result.value || Object.keys(result.value).length === 0) {
      console.log("\n⚠️  result.value is empty - student has no enrollments");
      return;
    }

    // Parse enrollment IDs
    const resultBytes = result.value as Uint8Array;
    const argsParser = new Args(resultBytes);

    const count = Number(argsParser.nextU32());
    console.log(`\n✅ Student has ${count} enrollment(s)`);

    const enrollmentIds: number[] = [];
    for (let i = 0; i < count; i++) {
      const id = Number(argsParser.nextU64());
      enrollmentIds.push(id);
      console.log(`  - Enrollment ID: ${id}`);
    }

    // Now try to read each enrollment
    console.log("\n🔍 Testing each enrollment:");
    for (const enrollmentId of enrollmentIds) {
      console.log(`\n  Testing enrollment ID ${enrollmentId}...`);
      try {
        const enrollmentResult = await provider.readSC({
          target: contractAddress,
          func: "getEnrollmentInfo",
          parameter: new Args().addU64(BigInt(enrollmentId)).serialize(),
        });

        if (enrollmentResult.info?.error) {
          console.log(`    ❌ Error: ${enrollmentResult.info.error.substring(0, 100)}...`);
        } else if (!enrollmentResult.value || Object.keys(enrollmentResult.value).length === 0) {
          console.log(`    ❌ Empty result`);
        } else {
          console.log(`    ✅ Successfully retrieved`);
        }
      } catch (err) {
        console.log(`    ❌ Exception: ${err}`);
      }
    }

  } catch (error) {
    console.error("\n❌ Test failed!");
    console.error("Error details:");
    console.error(error);
    process.exit(1);
  }
};

testCheckStudentEnrollments()
  .then(() => {
    console.log("\n✅ Test completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
