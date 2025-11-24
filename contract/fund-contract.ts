import {
  Account,
  JsonRpcProvider,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const fundContract = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS1ajwM6E9sJL5ykk1sjoXx6myq5v447ERW9gXLieV7guNnZHpeX";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("💰 Funding LearnChain Contract");
  console.log(`📝 Contract: ${contractAddress}`);
  console.log("");

  try {
    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);

    console.log(`💼 From address: ${account.address}`);

    // Send 5 MAS to the contract for storage costs
    const amountInNanoMAS = BigInt(5 * 1_000_000_000); // 5 MAS
    const feeInNanoMAS = BigInt(100_000_000); // 0.1 MAS

    console.log("");
    console.log("📤 Sending 5 MAS to contract...");

    const operation = await provider.sendJsonRPC('send_transactions', [
      {
        sender_public_key: account.publicKey,
        sender_address: account.address,
        receiver_address: contractAddress,
        amount: amountInNanoMAS.toString(),
        fee: feeInNanoMAS.toString(),
        expire_period: 9,
      },
    ]);

    console.log(`⏳ Transaction ID: ${operation[0]?.id || 'pending'}`);

    // Wait a bit for the transaction to be processed
    console.log("⏳ Waiting for transaction confirmation...");
    await new Promise(resolve => setTimeout(resolve, 3000));

    console.log("");
    console.log("🎉 Contract has been funded!");
    console.log(`📊 Amount sent: 5 MAS`);

  } catch (error) {
    console.error("Error funding contract:", error);
    throw error;
  }
};

fundContract().catch(console.error);
