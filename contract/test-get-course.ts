import { Account, Args, JsonRpcProvider, SmartContract } from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const testGetCourse = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12S7szzRf4mED784rBZv1tSJW1yp8UYy3T7WADMzRXFGSxBcpCH";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  const account = await Account.fromPrivateKey(secretKey);
  const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);
  const contract = new SmartContract(provider, contractAddress);

  console.log("📖 Getting course info for courseId = 1...");

  try {
    const args = new Args().addU64(1n);
    const result = await contract.read("getCourseInfo", args);
    console.log("✅ Course found!");
    console.log("Raw result:", result);
  } catch (error) {
    console.error("❌ Error:", error);
  }
};

testGetCourse();
