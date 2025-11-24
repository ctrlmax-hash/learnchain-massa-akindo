import {
  Account,
  Args,
  JsonRpcProvider,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testCheckStorageDirectly = async () => {
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12ZCu4bugQXDD8Kh5m4FBmxZD79EGVVzxekzPgqyEiC2bWJrzcC";

  // Build the storage key for enrollment ID 1
  // According to storage.ts: ENROLLMENT_KEY_PREFIX + enrollmentId.toString()
  const ENROLLMENT_KEY_PREFIX = "enrollment:";
  const enrollmentId = 1;
  const storageKey = ENROLLMENT_KEY_PREFIX + enrollmentId.toString();

  if (!networkUrl) {
    throw new Error("Missing JSON_RPC_URL_PUBLIC in .env");
  }

  console.log("🔍 Checking storage directly");
  console.log(`📡 Network: ${networkUrl}`);
  console.log(`📋 Contract: ${contractAddress}`);
  console.log(`🔑 Storage key: "${storageKey}"`);
  console.log("");

  try {
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl);

    // Get datastore entries for this contract
    console.log("Fetching contract storage...");
    const datastoreEntries = await provider.getContractDatastoreEntries({
      address: contractAddress,
    });

    console.log(`\n📊 Total storage entries: ${datastoreEntries.length}`);

    // Look for our enrollment key
    const enrollmentKey = Buffer.from(storageKey, 'utf-8');
    console.log(`\nSearching for key bytes: [${Array.from(enrollmentKey).join(', ')}]`);

    let found = false;
    for (const entry of datastoreEntries) {
      const keyBytes = Array.from(entry.key);
      const keyString = Buffer.from(entry.key).toString('utf-8');

      if (keyString.startsWith('enrollment:')) {
        console.log(`\n  Found enrollment key: "${keyString}"`);
        console.log(`    Key bytes: [${keyBytes.slice(0, 20).join(', ')}...]`);
        console.log(`    Value length: ${entry.value.length} bytes`);

        if (keyString === storageKey) {
          found = true;
          console.log(`    ✅ This is enrollment ${enrollmentId}!`);
          console.log(`    First 50 value bytes: [${Array.from(entry.value).slice(0, 50).join(', ')}]`);
        }
      }
    }

    if (!found) {
      console.log(`\n❌ Enrollment ${enrollmentId} NOT found in storage!`);
      console.log(`\nThis explains the "unreachable" error:`);
      console.log(`  - The student index points to enrollment ${enrollmentId}`);
      console.log(`  - But the enrollment data was never saved (or was deleted)`);
      console.log(`  - When getEnrollment() tries to load it, the assert fails`);
    } else {
      console.log(`\n✅ Enrollment ${enrollmentId} exists in storage`);
      console.log(`The issue must be in deserialization`);
    }

  } catch (error) {
    console.error("\n❌ Test failed!");
    console.error("Error details:");
    console.error(error);
    process.exit(1);
  }
};

testCheckStorageDirectly()
  .then(() => {
    console.log("\n✅ Test completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
