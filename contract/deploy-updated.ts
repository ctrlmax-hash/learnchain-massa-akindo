import { readFileSync } from "fs";
import { Account, Args, SmartContract, JsonRpcProvider } from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const deployUpdated = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  console.log("🚀 Deploying updated LearnChain contract");
  console.log("");

  try {
    const wasmBytes = readFileSync("./build/main.wasm");

    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);

    console.log(`💼 Account: ${account.address}`);
    console.log(`📡 Network: ${networkUrl}`);
    console.log(`📦 WASM size: ${(wasmBytes.length / 1024).toFixed(2)} KB`);
    console.log("");

    console.log("Deploying contract...");

    const contract = await SmartContract.deploy(
      provider,
      wasmBytes,
      new Args(),
      {
        coins: 10_000_000_000n, // 10 MAS for storage
        fee: 100_000_000n,
        maxGas: 3_980_000_000n,
      }
    );

    console.log("✅ Contract deployed successfully!");
    console.log(`📄 Contract address: ${contract.address}`);
    console.log("");
    console.log("Update your contract address in the frontend and scripts to:");
    console.log(`   ${contract.address}`);
  } catch (error) {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  }
};

deployUpdated()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
