import {
  Account,
  Args,
  JsonRpcProvider,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testStudentCourses = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12cxzRH7AgvunEuaD7nfqLgWxGJiz6YRUvYVpTQsyv6kuCk51ag";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  try {
    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);

    console.log("════════════════════════════════════════════");
    console.log("  Testing getStudentCourses");
    console.log("════════════════════════════════════════════");
    console.log("");
    console.log("📍 Account address:", account.address);
    console.log("");

    // Test getStudentCourses
    // Note: account.address might be an Address object, so convert to string
    const addressStr = typeof account.address === 'string'
      ? account.address
      : account.address?.toString?.() || String(account.address);

    console.log("📍 Address string:", addressStr);
    const args = new Args().addString(addressStr);
    console.log("🔍 Calling getStudentCourses with address:", addressStr);
    console.log("📦 Serialized args:", Array.from(args.serialize())
      .map((b) => b.toString(16).padStart(2, "0"))
      .join(" "));
    console.log("");

    const result = await provider.readSC({
      target: contractAddress,
      func: "getStudentCourses",
      parameter: args.serialize(),
    });

    console.log("📥 Result received");
    console.log("   Type:", typeof result);
    console.log("   Keys:", result && typeof result === "object" ? Object.keys(result) : "N/A");
    console.log("");

    if (result && typeof result === "object" && "value" in result) {
      const data = (result as any).value;
      console.log("📊 Result.value:");
      console.log("   Type:", typeof data);
      console.log("   instanceof Uint8Array:", data instanceof Uint8Array);
      console.log("   Length:", data?.length || 0);

      if (data && typeof data === "object") {
        const hexDump = Array.from(data as Uint8Array)
          .map((b) => b.toString(16).padStart(2, "0"))
          .join(" ");
        console.log("   Hex:", hexDump);
        console.log("   Decimal:", Array.from(data as Uint8Array).join(", "));
        console.log("");
        console.log("✅ Parsing attempt:");
        try {
          const argsParser = new Args(data as Uint8Array);
          const count = Number(argsParser.nextU32());
          console.log("   Count (U32):", count);

          if (count > 0) {
            const enrollmentIds: number[] = [];
            for (let i = 0; i < count; i++) {
              const enrollmentId = Number(argsParser.nextU64());
              enrollmentIds.push(enrollmentId);
              console.log(`   Enrollment ${i + 1}: ID ${enrollmentId}`);
            }
          } else {
            console.log("   No enrollments found");
          }
        } catch (e) {
          console.log("   ❌ Error parsing:", (e as Error).message);
        }
      }
    } else {
      console.log("❌ No result.value returned");
    }

  } catch (error) {
    console.error("❌ Error:", error);
  }
};

testStudentCourses().catch(console.error);
