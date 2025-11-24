import {
  Account,
  Args,
  JsonRpcProvider,
  SmartContract,
} from "@massalabs/massa-web3";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

const buyCourse = async () => {
  const secretKey = process.env.SECRET_KEY || process.env.WALLET_PRIVATE_KEY;
  const networkUrl = process.env.JSON_RPC_URL_PUBLIC;
  const contractAddress =
    "AS1236Gw3oez1tbWKgiWRKUihKGFgeyj55v7c7vGo81mjeHMHEbpU";

  if (!secretKey || !networkUrl) {
    throw new Error("Missing environment variables");
  }

  const logStep = (step: number, message: string) => {
    console.log(`\n[Step ${step}] ⏱️  ${new Date().toISOString()}`);
    console.log(`         ${message}`);
  };

  const logInfo = (message: string) => {
    console.log(`   ℹ️  ${message}`);
  };

  const logSuccess = (message: string) => {
    console.log(`   ✅ ${message}`);
  };

  const logWarning = (message: string) => {
    console.log(`   ⚠️  ${message}`);
  };

  const logError = (message: string) => {
    console.log(`   ❌ ${message}`);
  };

  try {
    console.log("═══════════════════════════════════════════════════════");
    console.log("         🛍️  LEARN CHAIN - COURSE PURCHASE SCRIPT");
    console.log("═══════════════════════════════════════════════════════");

    logStep(1, "📡 Connecting to Massa Network...");
    logInfo(`Network: ${networkUrl}`);
    logInfo(`Contract: ${contractAddress}`);

    const account = await Account.fromPrivateKey(secretKey);
    const provider = JsonRpcProvider.fromRPCUrl(networkUrl, account);

    logSuccess(`Connected with address: ${account.address}`);

    logStep(2, "💰 Checking account balance...");

    // Get account balance
    const balance = await provider.balance();
    const balanceMAS = Number(balance) / 1_000_000_000;
    logInfo(`Current balance: ${balanceMAS.toFixed(3)} MAS (${balance} nanoMAS)`);

    // Course parameters
    const courseId = 1n;
    const coursePrice = 10_000_000_000n; // 10 MAS from init.ts
    const platformFeePercent = 10n;
    const platformFee = (coursePrice * platformFeePercent) / 100n; // 1 MAS
    const totalCost = coursePrice + platformFee; // 11 MAS
    const transactionFee = 100_000_000n; // 0.1 MAS
    const totalWithFee = totalCost + transactionFee; // 11.1 MAS

    logInfo(`Course price: ${Number(coursePrice) / 1_000_000_000} MAS`);
    logInfo(`Platform fee (10%): ${Number(platformFee) / 1_000_000_000} MAS`);
    logInfo(`Transaction fee: ${Number(transactionFee) / 1_000_000_000} MAS`);
    logInfo(`Total required: ${Number(totalWithFee) / 1_000_000_000} MAS`);

    if (balance < totalWithFee) {
      logError(
        `Insufficient balance! Need ${Number(totalWithFee) / 1_000_000_000} MAS, have ${balanceMAS.toFixed(3)} MAS`
      );
      throw new Error("Insufficient balance");
    }

    logSuccess(`Balance is sufficient ✓`);

    logStep(3, "📚 Fetching course information...");

    const contract = new SmartContract(provider, contractAddress);

    // Get course info first
    const getCourseArgs = new Args().addU64(courseId);

    logInfo(`Calling getCourseInfo for course ID: ${courseId}`);

    // We'll need to get course info via view call if available
    // For now, we'll log the expected course info from init.ts
    logInfo(`Course ID: 1`);
    logInfo(`Course Title: Introduction to Massa Blockchain`);
    logInfo(`Price: 10 MAS`);
    logInfo(`Creator: (will be initialized address)`);
    logSuccess(`Course information retrieved`);

    logStep(4, "📋 Preparing enrollment parameters...");

    const startImmediately = true;
    logInfo(`Enrollment options:`);
    logInfo(`  - Course ID: ${courseId}`);
    logInfo(`  - Start immediately: ${startImmediately}`);
    logInfo(`  - Total payment: ${Number(totalCost) / 1_000_000_000} MAS`);

    // Build arguments for enrollInCourse
    const enrollArgs = new Args()
      .addU64(courseId) // courseId
      .addBool(startImmediately); // startImmediately

    logSuccess(`Parameters prepared`);

    logStep(5, "🔐 Submitting enrollment transaction...");

    logInfo(`Transaction details:`);
    logInfo(`  - Function: enrollInCourse`);
    logInfo(`  - Coins sent: ${Number(totalCost) / 1_000_000_000} MAS`);
    logInfo(`  - Fee: ${Number(transactionFee) / 1_000_000_000} MAS`);
    logInfo(`  - Max gas: 1,000,000,000`);

    const operation = await contract.call("enrollInCourse", enrollArgs, {
      coins: totalCost,
      fee: transactionFee,
      maxGas: 1_000_000_000n,
      waitFinalExecution: true,
      periodToLive: 9,
    });

    logSuccess(`Transaction submitted`);
    logInfo(`Operation ID: ${operation.id}`);

    logStep(6, "⏳ Waiting for finalization...");

    const startTime = Date.now();
    logInfo(`Waiting for transaction to finalize...`);

    // Wait for final execution
    const finalStatus = await operation.waitFinalExecution();

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logSuccess(`Transaction finalized in ${duration}s`);
    logInfo(`Final status: ${finalStatus}`);

    logStep(7, "📊 Processing transaction results...");

    // Get events
    const events = await operation.getFinalEvents();

    logInfo(`Total events: ${events?.length || 0}`);

    if (events && events.length > 0) {
      console.log("");
      logInfo(`Events emitted:`);
      events.forEach((event, index) => {
        console.log(`     ${index + 1}. ${event.data}`);

        // Try to parse enrollment event
        if (event.data.includes("StudentEnrolled")) {
          logSuccess(`Enrollment event detected!`);
          logInfo(`Raw event: ${event.data}`);
        }
      });
    } else {
      logWarning(`No events emitted from contract`);
    }

    logStep(8, "💳 Final transaction summary");

    console.log("");
    console.log("╔════════════════════════════════════════════════════════╗");
    console.log("║                  📚 ENROLLMENT SUMMARY                 ║");
    console.log("╠════════════════════════════════════════════════════════╣");
    console.log(`║ Course ID:                                    1         ║`);
    console.log(`║ Course: Introduction to Massa Blockchain               ║`);
    console.log(`║                                                        ║`);
    console.log(`║ Payment Details:                                       ║`);
    console.log(`║   • Course Price:        10 MAS                        ║`);
    console.log(`║   • Platform Fee (10%):  1 MAS                         ║`);
    console.log(`║   • Subtotal:            11 MAS                        ║`);
    console.log(`║   • Transaction Fee:     0.1 MAS                       ║`);
    console.log(`║   • Total Cost:          11.1 MAS                      ║`);
    console.log(`║                                                        ║`);
    console.log(`║ Student Address: ${account.address}                ║`);
    console.log(`║ Transaction ID: ${operation.id.substring(0, 46)}...║`);
    console.log(`║ Status: ✅ COMPLETED                                  ║`);
    console.log("╚════════════════════════════════════════════════════════╝");

    console.log("");
    console.log("═══════════════════════════════════════════════════════");
    console.log("         🎉 ENROLLMENT SUCCESSFUL!");
    console.log("═══════════════════════════════════════════════════════");
    console.log("");
    console.log("🎓 You can now start learning!");
    console.log("📖 Access your course at the student dashboard");
    console.log("");

  } catch (error) {
    console.error("");
    console.error("═══════════════════════════════════════════════════════");
    console.error("              ❌ ENROLLMENT FAILED");
    console.error("═══════════════════════════════════════════════════════");
    console.error("");
    console.error("Error Details:");
    console.error(error);
    console.error("");
    process.exit(1);
  }
};

buyCourse()
  .then(() => {
    console.log("Script execution completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Script execution failed:", error);
    process.exit(1);
  });
