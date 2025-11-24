import { Args } from "@massalabs/massa-web3";

// Simule exactement ce que fait init.ts
const optionsArgs = new Args()
  .addString("A cryptocurrency")
  .addString("A blockchain platform")
  .addString("A programming language")
  .addString("A database");

const optionsData = optionsArgs.serialize();
console.log("optionsData length:", optionsData.length);

const question1Args = new Args()
  .addU64(0n) // questionId
  .addString("What is Massa?")
  .addU8(0n) // QuestionType.MultipleChoice
  .addString("") // answerHash
  .addU8(10n) // points
  .addString("Massa is a decentralized blockchain")
  .addU32(4n) // options length
  .addU32(optionsData.length) // u32 prefix for nextBytes()
  .addUint8Array(optionsData); // options bytes

const question1Data = question1Args.serialize();
console.log("question1Data length:", question1Data.length);

const questionsArgs = new Args()
  .addU32(question1Data.length)
  .addUint8Array(question1Data);

const questionsData = questionsArgs.serialize();
console.log("questionsData length:", questionsData.length);

const quizArgs = new Args()
  .addU64(0n) // quizId
  .addU32(1n) // questions count
  .addU32(questionsData.length)
  .addUint8Array(questionsData)
  .addU8(60n) // passingScore
  .addU64(0n) // timeLimit
  .addU8(3n); // maxAttempts

const quizData = quizArgs.serialize();
console.log("quizData length:", quizData.length);

const emptyResourcesData = new Args().serialize();
console.log("emptyResourcesData length:", emptyResourcesData.length);

const moduleArgs = new Args()
  .addU8(0n) // moduleId
  .addString("Introduction to Massa")
  .addString("Learn the basics of Massa blockchain")
  .addString("QmHash123") // contentHash
  .addU8(0n) // contentType.Video
  .addU64(30n) // estimatedDuration
  .addU64(0n) // unlockDelay
  .addU32(quizData.length) // u32 prefix for quizData
  .addUint8Array(quizData) // quiz bytes
  .addU8(60n) // requiredScore
  .addU32(0n) // resources length
  .addU32(emptyResourcesData.length) // u32 prefix for resourcesData
  .addUint8Array(emptyResourcesData); // empty resources data

const moduleData = moduleArgs.serialize();
console.log("moduleData length:", moduleData.length);

// Log the structure
console.log("\n=== Serialization Structure ===");
console.log("Question:");
console.log("  - questionId: u64");
console.log("  - questionText: string");
console.log("  - questionType: u8");
console.log("  - answerHash: string");
console.log("  - points: u8");
console.log("  - explanation: string");
console.log("  - options.length: u32 (4)");
console.log("  - options data: u32 prefix + bytes (" + optionsData.length + ")");
console.log("  Total question bytes:", question1Data.length);

console.log("\nQuestions wrapper:");
console.log("  - question1 data: u32 prefix + bytes (" + question1Data.length + ")");
console.log("  Total questions bytes:", questionsData.length);

console.log("\nQuiz:");
console.log("  - quizId: u64");
console.log("  - questions count: u32 (1)");
console.log("  - questions data: u32 prefix + bytes (" + questionsData.length + ")");
console.log("  - passingScore: u8");
console.log("  - timeLimit: u64");
console.log("  - maxAttempts: u8");
console.log("  Total quiz bytes:", quizData.length);

const modulesArgs = new Args()
  .addU32(1n) // 1 module
  .addU32(moduleData.length)
  .addUint8Array(moduleData);

const modulesData = modulesArgs.serialize();
console.log("modulesData length:", modulesData.length);

console.log("\nModule:");
console.log("  - moduleId: u8");
console.log("  - title: string");
console.log("  - description: string");
console.log("  - contentHash: string");
console.log("  - contentType: u8");
console.log("  - estimatedDuration: u64");
console.log("  - unlockDelay: u64");
console.log("  - quiz data: u32 prefix + bytes (" + quizData.length + ")");
console.log("  - requiredScore: u8");
console.log("  - resources length: u32 (0)");
console.log("  - resources data: u32 prefix + bytes (" + emptyResourcesData.length + ")");
console.log("  Total module bytes:", moduleData.length);

console.log("\nModules wrapper:");
console.log("  - modules count: u32 (1)");
console.log("  - module data: u32 prefix + bytes (" + moduleData.length + ")");
console.log("  Total modules bytes:", modulesData.length);
