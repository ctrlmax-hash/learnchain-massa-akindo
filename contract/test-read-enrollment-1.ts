import {
  Account,
  Args,
  JsonRpcProvider,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testReadEnrollment = async () => {
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12ZCu4bugQXDD8Kh5m4FBmxZD79EGVVzxekzPgqyEiC2bWJrzcC";
  const enrollmentId = 1n;

  if (!networkUrl) {
    throw new Error("Missing JSON_RPC_URL_PUBLIC in .env");
  }

  console.log("🔍 Testing getEnrollmentInfo for enrollment ID:", enrollmentId);
  console.log(`📡 Network: ${networkUrl}`);
  console.log(`📋 Contract: ${contractAddress}`);
  console.log("");

  try {
    // Create a read-only provider (no account needed)
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl);

    console.log("Calling getEnrollmentInfo...");
    const result = await provider.readSC({
      target: contractAddress,
      func: "getEnrollmentInfo",
      parameter: new Args().addU64(enrollmentId).serialize(),
    });

    console.log("\n📊 Full result object:");
    console.log(JSON.stringify(result, null, 2));

    if (result.info?.error) {
      console.log("\n❌ Error in result.info.error:");
      console.log(result.info.error);
    }

    if (!result.value || Object.keys(result.value).length === 0) {
      console.log("\n⚠️  result.value is empty or null");
      return;
    }

    console.log("\n✅ Successfully retrieved enrollment data");

    // Try to parse the data
    const resultBytes = result.value as Uint8Array;
    console.log(`\n📦 Raw bytes length: ${resultBytes.length}`);
    console.log(`First 50 bytes: ${Array.from(resultBytes.slice(0, 50))}`);

    const argsParser = new Args(resultBytes);

    try {
      console.log("\nParsing fields:");
      const enrollmentIdVal = Number(argsParser.nextU64());
      console.log(`  enrollmentId: ${enrollmentIdVal}`);

      const student = argsParser.nextString();
      console.log(`  student: ${student}`);

      const courseId = Number(argsParser.nextU64());
      console.log(`  courseId: ${courseId}`);

      const currentModuleIndex = Number(argsParser.nextU8());
      console.log(`  currentModuleIndex: ${currentModuleIndex}`);

      console.log("\n✅ Basic fields parsed successfully!");
    } catch (parseError) {
      console.log("\n❌ Error parsing enrollment data:");
      console.log(parseError);
    }
  } catch (error) {
    console.error("\n❌ Test failed!");
    console.error("Error details:");
    console.error(error);
    process.exit(1);
  }
};

testReadEnrollment()
  .then(() => {
    console.log("\n✅ Test completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
