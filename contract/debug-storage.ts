import * as dotenv from "dotenv";

dotenv.config();

const debugStorage = async () => {
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS1MRbPymt7rLNCRuZ3sX67qohmhQTmV28Yh4b58JzoFa5uBTFJL";

  if (!networkUrl) {
    throw new Error("Missing JSON_RPC_URL_PUBLIC");
  }

  console.log("🔍 Debugging LearnChain Storage");
  console.log(`📝 Contract: ${contractAddress}`);
  console.log("");

  try {
    // Helper to convert string to bytes for storage keys
    const stringToBytes = (str: string): Uint8Array => {
      const encoder = new TextEncoder();
      return encoder.encode(str);
    };

    const keysToDecode = [
      "COURSE_COUNTER",
      "COURSE:1",
      "CREATOR_INDEX:AU1evxqL3ECRy3Lu5TWgxnJiHeth5gBqyBST2kZGqGQvxfXQcWzV",
      "CATEGORY_INDEX:0",
      "CATEGORY_INDEX:1",
      "CATEGORY_INDEX:2",
      "CATEGORY_INDEX:3",
      "CATEGORY_INDEX:4",
      "CATEGORY_INDEX:5",
      "CATEGORY_INDEX:6",
    ];

    console.log("📊 Storage Keys Debug:");
    console.log("");

    for (const keyStr of keysToDecode) {
      const keyBytes = stringToBytes(keyStr);

      try {
        // Use the public API endpoint directly with fetch
        const response = await fetch(networkUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: "1",
            method: "get_datastore_entries",
            params: [
              {
                address: contractAddress,
                keys: [Array.from(keyBytes)],
              },
            ],
          }),
        });

        const result = await response.json();

        if (result.result && result.result.length > 0 && result.result[0]) {
          const hexData = result.result[0];
          const data = Buffer.from(hexData, "hex");
          console.log(`✅ Key: "${keyStr}"`);
          console.log(`   Length: ${data.length} bytes`);
          console.log(`   Hex: ${hexData}`);
          console.log(`   First 20 bytes: [${Array.from(data.slice(0, 20))}]`);
          console.log("");
        } else {
          console.log(`❌ Key: "${keyStr}" - NOT FOUND`);
          console.log("");
        }
      } catch (e) {
        console.log(`❌ Key: "${keyStr}" - ERROR: ${(e as Error).message}`);
        console.log("");
      }
    }

    console.log("🎯 Summary:");
    console.log("- COURSE_COUNTER tells us how many courses exist");
    console.log("- COURSE:1 contains the actual course data");
    console.log("- CREATOR_INDEX:AU1... contains course IDs created by that address");
    console.log("- CATEGORY_INDEX:X contains course IDs in each category");

  } catch (error) {
    console.error("Error:", error);
  }
};

debugStorage().catch(console.error);
