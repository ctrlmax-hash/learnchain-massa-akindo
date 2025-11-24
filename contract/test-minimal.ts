import { Account, Args, JsonRpcProvider, SmartContract } from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

dotenv.config();

const test = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress = "AS12HX1V15hFDNSJDAyHCR8iMUxJ1LAcNwKJfFaSkDuDSfpDfZenD";

  const account = await Account.fromPrivateKey(secretKey!);
  const provider = JsonRpcProvider.fromRPCUrl(networkUrl!, account);
  const contract = new SmartContract(provider, contractAddress);

  // Test 1: Simple module with NO resources (empty array)
  console.log("Test 1: Empty resources");
  const module1 = new Args()
    .addU8(0n)
    .addString("Title")
    .addString("Desc")
    .addString("hash")
    .addU8(0n)
    .addU64(30n)
    .addU64(0n)
    .addU8(1n)
    .addU8(60n)
    .addU8(3n)
    .addU32(0n)
    .addUint8Array(new Args().serialize());  // Empty array!
  
  console.log("Module bytes:", module1.serialize());
  console.log("Length:", module1.serialize().length);
};

test();
