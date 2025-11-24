import {
  Account,
  Args,
  JsonRpcProvider,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testRead = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12cxzRH7AgvunEuaD7nfqLgWxGJiz6YRUvYVpTQsyv6kuCk51ag";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🔍 Testing getCourseInfo for course ID 1");
  console.log("");

  try {
    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);

    const args = new Args().addU64(BigInt(1));

    const result = await provider.readSC({
      target: contractAddress,
      func: "getCourseInfo",
      parameter: args.serialize(),
    });

    console.log("Result type:", typeof result);
    console.log("Result:", result);

    if (result && typeof result === "object" && "value" in result) {
      const data = (result as any).value;
      console.log("");
      console.log("✅ Course data received!");
      console.log("Data type:", typeof data);
      console.log("Data length:", data?.length || 0);

      if (data && typeof data === "object") {
        console.log("Data keys:", Object.keys(data));
        console.log("Data:", data);
      }
    } else {
      console.log("❌ No course data returned");
    }

  } catch (error) {
    console.error("Error:", error);
  }
};

testRead().catch(console.error);
