import { useCallback } from "react";
import { useMassaWallet } from "./useMassaWallet";
import { useTransactionToast } from "./useTransactionToast";
import { CONTRACT_ADDRESS, CONTRACT_FUNCTIONS } from "../config/contract";
import { Args, OperationStatus } from "@massalabs/massa-web3";
import type {
  Course,
  Enrollment,
  EnrollmentStatus,
  Module,
  Quiz,
  Question,
} from "../types/contract";
import { pollAsyncEvents, extractErrorMessage } from "../utils/eventPoller";
import { getReadOnlyProvider } from "../utils/readOnlyProvider";

// ==========================================
// PARSING HELPERS
// ==========================================

/**
 * Parse a Question from Args
 */
function parseQuestion(args: Args): Question {
  // @ts-expect-error - questionId is needed for parsing order but not used
  const _questionId = args.nextU64();
  const questionText = args.nextString();
  // @ts-expect-error - questionType is needed for parsing order but not used
  const _questionType = args.nextU8();
  const correctAnswerIndex = args.nextU8(); // Changed from answerHash to correctAnswerIndex
  const points = args.nextU8();
  // @ts-expect-error - explanation is needed for parsing order but not used
  const _explanation = args.nextString();
  const optionsLength = args.nextU32();
  const optionsData = args.nextUint8Array();
  const optionsArgs = new Args(optionsData);

  const options: string[] = [];
  for (let i = 0; i < optionsLength; i++) {
    const option = optionsArgs.nextString();
    options.push(option);
  }

  return {
    questionText,
    options,
    correctAnswerIndex: Number(correctAnswerIndex), // Changed from answerHash
    points: Number(points),
  };
}

/**
 * Parse a Quiz from Args
 */
function parseQuiz(args: Args): Quiz {
  // @ts-expect-error - quizId is needed for parsing order but not used
  const _quizId = args.nextU64();
  const questionsLength = args.nextU32();
  const questionsData = args.nextUint8Array();
  const questionsArgs = new Args(questionsData);

  const questions: Question[] = [];
  for (let i = 0; i < questionsLength; i++) {
    const questionData = questionsArgs.nextUint8Array();
    const questionArgs = new Args(questionData);
    questions.push(parseQuestion(questionArgs));
  }

  const passingScore = args.nextU8();
  const timeLimit = args.nextU64();
  const maxAttempts = args.nextU8();

  return {
    questions,
    passingScore: Number(passingScore),
    timeLimit: Number(timeLimit),
    maxAttempts: Number(maxAttempts),
  };
}

/**
 * Parse a Module from Args
 */
function parseModule(args: Args): Module {
  const moduleId = args.nextU8();
  const title = args.nextString();
  const description = args.nextString();
  const content = args.nextString(); // Markdown content
  const contentHash = args.nextString();
  const contentType = args.nextU8();
  const estimatedDuration = args.nextU64();
  const unlockDelay = args.nextU64();
  const questionCount = args.nextU8(); // NEW - quiz stored separately
  const requiredScore = args.nextU8();
  const maxAttempts = args.nextU8(); // NEW - from quiz
  const resourcesLength = args.nextU32();
  const resourcesData = args.nextUint8Array();
  const resourcesArgs = new Args(resourcesData);

  const resources: string[] = [];
  for (let i = 0; i < resourcesLength; i++) {
    const resource = resourcesArgs.nextString();
    resources.push(resource);
  }

  return {
    moduleId: Number(moduleId),
    title,
    description,
    content,
    contentHash,
    contentType: Number(contentType) as any,
    estimatedDuration: Number(estimatedDuration),
    unlockDelay: Number(unlockDelay),
    questionCount: Number(questionCount), // NEW
    requiredScore: Number(requiredScore),
    maxAttempts: Number(maxAttempts), // NEW
    resources,
  };
}

/**
 * Parse a Course from Args
 */
function parseCourse(data: Uint8Array): Course | null {
  try {
    const args = new Args(data);

    const courseId = args.nextU64();
    const creator = args.nextString();
    const title = args.nextString();
    const description = args.nextString();
    const imageHash = args.nextString();
    const category = args.nextU8();
    const level = args.nextU8();
    const price = args.nextU256();
    const modulesLength = args.nextU32();
    const modulesData = args.nextUint8Array();
    const modulesArgs = new Args(modulesData);

    const modules: Module[] = [];
    for (let i = 0; i < modulesLength; i++) {
      const moduleData = modulesArgs.nextUint8Array();
      const moduleArgs = new Args(moduleData);
      modules.push(parseModule(moduleArgs));
    }

    const totalDuration = args.nextU64();
    const prerequisitesLength = args.nextU32();
    const prerequisitesData = args.nextUint8Array();
    const prerequisitesArgs = new Args(prerequisitesData);

    const prerequisites: number[] = [];
    for (let i = 0; i < prerequisitesLength; i++) {
      const prereq = prerequisitesArgs.nextU64();
      prerequisites.push(Number(prereq));
    }

    const certificateTemplateHash = args.nextString();
    const createdAt = args.nextU64();
    const totalEnrollments = args.nextU64();
    const totalRevenue = args.nextU256();
    const averageRating = args.nextU8();
    const completionRate = args.nextU8();

    return {
      courseId: Number(courseId),
      creator,
      title,
      description,
      imageHash,
      category: Number(category) as any,
      level: Number(level) as any,
      price: price.toString(),
      modules,
      totalDuration: Number(totalDuration),
      prerequisites,
      certificateTemplateHash,
      createdAt: Number(createdAt),
      totalEnrollments: Number(totalEnrollments),
      totalRevenue: totalRevenue.toString(),
      averageRating: Number(averageRating),
      completionRate: Number(completionRate),
    };
  } catch (error) {
    console.error("Error parsing course:", error);
    return null;
  }
}

/**
 * Hook for interacting with LearnChain smart contract on BuildNet
 */
export const useLearnChain = () => {
  const { account } = useMassaWallet();
  const toast = useTransactionToast();

  // Read function: Get course info
  const getCourseInfo = useCallback(
    async (courseId: number): Promise<Course | null> => {
      try {
        const provider = await getReadOnlyProvider();
        const args = new Args().addU64(BigInt(courseId));

        // Use readSC for read-only operations with read-only provider
        const result = await provider.readSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.getCourseInfo,
          parameter: args.serialize(),
        });

        // Parse result and return Course object
        if (result && typeof result === "object" && "value" in result) {
          console.log("🔍 getCourseInfo - value type:", typeof result.value);
          console.log(
            "🔍 getCourseInfo - value instanceof Uint8Array:",
            result.value instanceof Uint8Array
          );

          const courseData = result.value as Uint8Array;

          console.log(
            "🔍 getCourseInfo - courseData length:",
            courseData.length
          );
          return parseCourse(courseData);
        }
        return null;
      } catch (error) {
        console.error("Error getting course info:", error);
        return null;
      }
    },
    []
  );

  // Read function: Get enrollment info
  const getEnrollmentInfo = useCallback(
    async (enrollmentId: number): Promise<Enrollment | null> => {
      try {
        const provider = await getReadOnlyProvider();
        const args = new Args().addU64(BigInt(enrollmentId));

        const result = await provider.readSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.getEnrollmentInfo,
          parameter: args.serialize(),
        });
        console.log("getEnrollmentInfo result:", result);

        if (!result.value) return null;

        const resultBytes = result.value as Uint8Array;

        // Check if we have enough bytes for at least the first field (enrollmentId: 8 bytes)
        if (resultBytes.length < 8) {
          console.error(`Enrollment ${enrollmentId} not found or invalid data (received ${resultBytes.length} bytes)`);
          return null;
        }

        const argsParser = new Args(resultBytes);

        // Parse enrollment fields in order
        const enrollmentIdVal = Number(argsParser.nextU64());
        const student = argsParser.nextString();
        const courseId = Number(argsParser.nextU64());
        const currentModuleIndex = Number(argsParser.nextU8());

        // Parse modulesCompleted
        const modulesCompletedLength = Number(argsParser.nextU32());
        const modulesCompleted: number[] = [];
        if (modulesCompletedLength > 0) {
          const modulesCompletedData = argsParser.nextUint8Array();
          const modulesCompletedArgs = new Args(modulesCompletedData);
          for (let i = 0; i < modulesCompletedLength; i++) {
            modulesCompleted.push(Number(modulesCompletedArgs.nextU8()));
          }
        }

        // Parse quizScores
        const quizScoresLength = Number(argsParser.nextU32());
        const quizScores = new Map<number, number>();
        if (quizScoresLength > 0) {
          const quizScoresData = argsParser.nextUint8Array();
          const quizScoresArgs = new Args(quizScoresData);
          for (let i = 0; i < quizScoresLength; i++) {
            const key = Number(quizScoresArgs.nextU8());
            const value = Number(quizScoresArgs.nextU8());
            quizScores.set(key, value);
          }
        }

        // Parse timing fields
        const enrolledAt = Number(argsParser.nextU64());
        const lastActivityAt = Number(argsParser.nextU64());
        const nextUnlockAt = Number(argsParser.nextU64());
        const completedAt = Number(argsParser.nextU64());

        // Parse unlockSchedule
        const unlockScheduleLength = Number(argsParser.nextU32());
        const unlockSchedule: number[] = [];
        if (unlockScheduleLength > 0) {
          const unlockScheduleData = argsParser.nextUint8Array();
          const unlockScheduleArgs = new Args(unlockScheduleData);
          for (let i = 0; i < unlockScheduleLength; i++) {
            unlockSchedule.push(Number(unlockScheduleArgs.nextU64()));
          }
        }

        // Parse deferredCallIds
        const deferredCallIdsLength = Number(argsParser.nextU32());
        const deferredCallIds: string[] = [];
        if (deferredCallIdsLength > 0) {
          const deferredCallIdsData = argsParser.nextUint8Array();
          const deferredCallIdsArgs = new Args(deferredCallIdsData);
          for (let i = 0; i < deferredCallIdsLength; i++) {
            deferredCallIds.push(deferredCallIdsArgs.nextString());
          }
        }

        // Parse status, certificateTokenId, refundEligible
        const status = Number(argsParser.nextU8()) as EnrollmentStatus;
        const certificateTokenId = Number(argsParser.nextU64());
        const refundEligible = argsParser.nextBool();

        const enrollment: Enrollment = {
          enrollmentId: enrollmentIdVal,
          student,
          courseId,
          currentModuleIndex,
          modulesCompleted,
          quizScores,
          enrolledAt,
          lastActivityAt,
          nextUnlockAt,
          completedAt,
          unlockSchedule,
          deferredCallIds,
          status,
          certificateTokenId,
          refundEligible,
        };

        console.log("✅ Enrollment parsed successfully:", enrollment);
        return enrollment;
      } catch (error) {
        console.error("Error getting enrollment info:", error);
        return null;
      }
    },
    []
  );

  // Read function: Get student courses
  const getStudentCourses = useCallback(
    async (studentAddress: string | any): Promise<number[]> => {
      try {
        // Convert Address object to string if necessary
        const addressStr =
          typeof studentAddress === "string"
            ? studentAddress
            : studentAddress?.toString?.() || String(studentAddress);

        const provider = await getReadOnlyProvider();
        const args = new Args().addString(addressStr);

        const result = await provider.readSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.getStudentCourses,
          parameter: args.serialize(),
        });

        if (!result || !result.value) return [];

        const argsParser = new Args(result.value as Uint8Array);

        // Parse enrollment count and IDs
        const count = Number(argsParser.nextU32());

        if (count === 0) {
          return [];
        }

        const enrollmentIds: number[] = [];
        for (let i = 0; i < count; i++) {
          const enrollmentId = Number(argsParser.nextU64());
          enrollmentIds.push(enrollmentId);
        }

        return enrollmentIds;
      } catch (error) {
        console.error("Error getting student courses:", error);
        return [];
      }
    },
    []
  );

  // Read function: Get courses by category
  const getCoursesByCategory = useCallback(
    async (category: number): Promise<number[]> => {
      try {
        const provider = await getReadOnlyProvider();
        const args = new Args().addU8(BigInt(category));

        const result = await provider.readSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.getCoursesByCategory,
          parameter: args.serialize(),
        });

        console.log("🔍 result brut:", result);
        console.log("🔍 value type:", typeof result?.value);
        console.log(
          "🔍 value instanceof Uint8Array:",
          result?.value instanceof Uint8Array
        );

        if (result && typeof result === "object" && "value" in result) {
          const courseIdData = result.value as Uint8Array;

          console.log("🔍 courseIdData:", courseIdData);
          console.log(
            "🔍 courseIdData first 20 bytes:",
            Array.from(courseIdData.slice(0, 20))
          );

          const argsParser = new Args(courseIdData);
          const count = Number(argsParser.nextU32());

          console.log("📊 getCoursesByCategory debug:", {
            category,
            hasResult: !!result,
            hasValue: result && "value" in result,
            courseIdDataLength: courseIdData?.length,
            count,
          });

          if (count > 0) {
            console.log(`✅ Category ${category} has ${count} course(s)!`);
          } else {
            console.log(`ℹ️  Category ${category} has no courses`);
          }

          const courseIds: number[] = [];
          for (let i = 0; i < count; i++) {
            const courseId = argsParser.nextU64();
            const courseIdNum = Number(courseId);
            console.log(`  📌 Course ${i + 1}/${count}: ID ${courseIdNum}`);
            courseIds.push(courseIdNum);
          }

          console.log("📊 Final courseIds:", courseIds);
          return courseIds;
        }
        return [];
      } catch (error) {
        console.error("Error getting courses by category:", error);
        return [];
      }
    },
    []
  );

  // Read function: Get all courses from all categories
  const getAllCourses = useCallback(async (): Promise<Course[]> => {
    try {
      const allCourses: Course[] = [];
      const categories = [0, 1, 2, 3, 4, 5, 6]; // All CourseCategory values

      // Fetch course IDs from each category
      for (const category of categories) {
        const courseIds = await getCoursesByCategory(category);

        // Fetch full course data for each ID
        for (const courseId of courseIds) {
          const course = await getCourseInfo(courseId);
          if (course) {
            allCourses.push(course);
          }
        }
      }

      return allCourses;
    } catch (error) {
      console.error("Error getting all courses:", error);
      return [];
    }
  }, [getCoursesByCategory, getCourseInfo]);

  // Write function: Create course
  const createCourse = useCallback(
    async (courseData: {
      title: string;
      description: string;
      imageHash: string;
      category: number;
      level: number;
      price: string;
      modules: any[];
      certificateTemplateHash: string;
    }) => {
      if (!account) {
        throw new Error("Wallet not connected");
      }

      const toastId = toast.showPending("Creating course...");

      try {
        // Convert price from MAS to nanoMAS (10^9)
        const priceInMas = parseFloat(courseData.price);
        const priceInNanoMas = BigInt(Math.floor(priceInMas * 1_000_000_000));

        // === SERIALIZE QUIZZES (SEPARATE) ===
        const quizzesArgs = new Args().addU32(
          BigInt(courseData.modules.length)
        ); // Count first!

        for (const module of courseData.modules) {
          // Validate module has at least one question
          if (!module.quiz.questions || module.quiz.questions.length === 0) {
            throw new Error(
              `Module "${module.title}" must have at least one question with valid options`
            );
          }

          // Serialize questions
          const questionsArgs = new Args();

          for (const question of module.quiz.questions) {
            // Serialize options WITHOUT filtering (match test script behavior)
            const optionsArgs = new Args();
            for (const option of question.options) {
              optionsArgs.addString(option);
            }

            const optionsSerialized = optionsArgs.serialize();
            console.log("📝 [FRONTEND] Options Args:");
            console.log("  - Count:", question.options.length);
            console.log("  - Options:", question.options);
            console.log("  - Serialized length:", optionsSerialized.length);
            console.log(
              "  - First 50 bytes:",
              Array.from(optionsSerialized.slice(0, 50))
            );

            const questionArgs = new Args()
              .addU64(BigInt(0)) // questionId - will be assigned by contract
              .addString(question.text)
              .addU8(BigInt(0)) // QuestionType.MultipleChoice
              .addU8(BigInt(question.correctOptionIndex)) // Use original index
              .addU8(BigInt(question.points))
              .addString(question.explanation)
              .addU32(BigInt(question.options.length)) // Use original length
              .addUint8Array(optionsArgs.serialize());

            const questionSerialized = questionArgs.serialize();
            console.log("📝 [FRONTEND] Question Args:");
            console.log("  - questionId:", 0);
            console.log("  - text:", question.text);
            console.log("  - type:", 0);
            console.log("  - correctAnswerIndex:", question.correctOptionIndex);
            console.log("  - points:", question.points);
            console.log("  - explanation:", question.explanation);
            console.log("  - optionsLength:", question.options.length);
            console.log("  - Serialized length:", questionSerialized.length);
            console.log(
              "  - First 100 bytes:",
              Array.from(questionSerialized.slice(0, 100))
            );

            questionsArgs.addUint8Array(questionArgs.serialize());
          }

          console.log("📦 [FRONTEND] Questions Wrapper:");
          console.log("  - Questions count:", module.quiz.questions.length);
          console.log(
            "  - Wrapper serialized length:",
            questionsArgs.serialize().length
          );

          // Serialize quiz (stored separately, not in module)
          const quizArgs = new Args()
            .addU64(BigInt(0)) // quizId - will be assigned by contract
            .addU32(BigInt(module.quiz.questions.length))
            .addUint8Array(questionsArgs.serialize())
            .addU8(BigInt(module.quiz.passingScore || 60))
            .addU64(BigInt(0)) // timeLimit - 0 = no limit
            .addU8(BigInt(module.quiz.maxAttempts || 3));

          const quizSerialized = quizArgs.serialize();
          console.log("📝 [FRONTEND] Quiz Args:");
          console.log("  - quizId:", 0);
          console.log("  - questionsLength:", module.quiz.questions.length);
          console.log("  - passingScore:", module.quiz.passingScore || 60);
          console.log("  - timeLimit:", 0);
          console.log("  - maxAttempts:", module.quiz.maxAttempts || 3);
          console.log("  - Serialized length:", quizSerialized.length);
          console.log(
            "  - First 100 bytes:",
            Array.from(quizSerialized.slice(0, 100))
          );

          quizzesArgs.addUint8Array(quizArgs.serialize());
        }

        // === SERIALIZE MODULES (WITHOUT QUIZ) ===
        const modulesArgs = new Args().addU32(
          BigInt(courseData.modules.length)
        ); // Count first!

        for (const module of courseData.modules) {
          // Serialize module WITHOUT quiz (quiz stored separately)
          const moduleArgs = new Args()
            .addU8(BigInt(0)) // moduleId - will be assigned by contract
            .addString(module.title || "")
            .addString(module.description || "")
            .addString(module.content || "") // Markdown content
            .addString(module.contentHash || "")
            .addU8(BigInt(0)) // contentType.Video
            .addU64(BigInt(module.duration || 30))
            .addU64(BigInt(module.unlockDelay || 0))
            .addU8(BigInt(module.quiz.questions.length)) // questionCount - NEW
            .addU8(BigInt(module.requiredScore || 60)) // requiredScore
            .addU8(BigInt(module.quiz.maxAttempts || 3)) // maxAttempts - NEW
            .addU32(BigInt(0)) // resources length
            .addUint8Array(new Args().serialize()); // empty resources

          const moduleSerialized = moduleArgs.serialize();
          console.log("📝 [FRONTEND] Module Args:");
          console.log("  - moduleId:", 0);
          console.log("  - title:", module.title);
          console.log("  - description:", module.description);
          console.log("  - contentHash:", module.contentHash);
          console.log("  - contentType:", 0);
          console.log("  - duration:", module.duration || 30);
          console.log("  - unlockDelay:", module.unlockDelay || 0);
          console.log("  - questionCount:", module.quiz.questions.length);
          console.log("  - requiredScore:", module.requiredScore || 60);
          console.log("  - maxAttempts:", module.quiz.maxAttempts || 3);
          console.log("  - resourcesLength:", 0);
          console.log("  - Serialized length:", moduleSerialized.length);
          console.log(
            "  - First 150 bytes:",
            Array.from(moduleSerialized.slice(0, 150))
          );

          modulesArgs.addUint8Array(moduleArgs.serialize());
        }

        console.log("📦 [FRONTEND] Modules Wrapper:");
        console.log("  - Modules count:", courseData.modules.length);
        console.log(
          "  - Wrapper serialized length:",
          modulesArgs.serialize().length
        );

        console.log("📦 [FRONTEND] Quizzes Wrapper:");
        console.log("  - Quizzes count:", courseData.modules.length);
        console.log(
          "  - Wrapper serialized length:",
          quizzesArgs.serialize().length
        );

        // Build main arguments (with BOTH modulesData and quizzesData)
        const args = new Args()
          .addString(courseData.title || "")
          .addString(courseData.description || "")
          .addString(courseData.imageHash || "")
          .addU8(BigInt(courseData.category || 0))
          .addU8(BigInt(courseData.level || 0))
          .addU256(priceInNanoMas)
          .addUint8Array(modulesArgs.serialize()) // modulesData
          .addUint8Array(quizzesArgs.serialize()) // quizzesData - NEW
          .addString(courseData.certificateTemplateHash || "");

        const finalSerialized = args.serialize();
        console.log("📦 [FRONTEND] FINAL Course Args:");
        console.log("  - title:", courseData.title);
        console.log("  - description:", courseData.description);
        console.log("  - imageHash:", courseData.imageHash);
        console.log("  - category:", courseData.category || 0);
        console.log("  - level:", courseData.level || 0);
        console.log("  - price:", priceInNanoMas.toString());
        console.log(
          "  - certificateTemplateHash:",
          courseData.certificateTemplateHash
        );
        console.log("  - FINAL Serialized length:", finalSerialized.length);
        console.log(
          "  - First 200 bytes:",
          Array.from(finalSerialized.slice(0, 200))
        );
        console.log(
          "  - Modules wrapper length:",
          modulesArgs.serialize().length
        );
        console.log(
          "  - Quizzes wrapper length:",
          quizzesArgs.serialize().length
        );

        // Submit transaction
        const operation = await account.callSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.createCourse,
          parameter: args.serialize(),
          coins: 0n,
          fee: 100_000_000n,
          maxGas: 4_294_167_295n, // Increased for complex data
        });

        console.log("Course creation transaction submitted:", operation.id);

        toast.updatePending(
          "Transaction submitted!",
          "Waiting for blockchain confirmation...",
          toastId
        );

        // Wait for final confirmation
        const [finalStatus, eventResult] = await Promise.all([
          operation.waitSpeculativeExecution(),
          pollAsyncEvents(account, operation.id),
        ]);

        if (eventResult.isError) {
          const errorMessage =
            extractErrorMessage(eventResult.events) || "Course creation failed";
          console.error("Contract execution error:", errorMessage);
          throw new Error(errorMessage);
        }

        // Check for actual failure states instead of expecting specific success value
        if (finalStatus === OperationStatus.SpeculativeError ||
            finalStatus === OperationStatus.Error ||
            finalStatus === OperationStatus.NotFound) {
          throw new Error("Course creation failed on blockchain");
        }

        console.log("Course creation confirmed:", operation.id);
        toast.showSuccess(
          "Course created successfully!",
          "Your course is now available on the platform",
          toastId
        );
        return {
          success: true,
          operationId: operation.id,
          events: eventResult.events,
        };
      } catch (error) {
        console.error("Error creating course:", error);
        toast.showError("Failed to create course", error, toastId);
        throw error;
      }
    },
    [account, toast]
  );

  // Write function: Enroll in course
  const enrollInCourse = useCallback(
    async (courseId: number, startImmediately: boolean, price: bigint) => {
      if (!account) {
        throw new Error("Wallet not connected");
      }

      // Stage 1: Submitting transaction
      const toastId = toast.showPending("Submitting transaction...");

      try {
        // Calculate total price with platform fee (10%)
        const platformFee = (price * 10n) / 100n;
        const totalAmount = price + platformFee;

        const args = new Args()
          .addU64(BigInt(courseId))
          .addBool(startImmediately);

        // DEBUG: Log serialization details
        const serialized = args.serialize();
        console.group("🔍 enrollInCourse - Serialization Debug");
        console.log("📝 Input parameters:", {
          courseId,
          courseIdAsBigInt: BigInt(courseId),
          startImmediately,
          price: price.toString(),
        });
        console.log("📦 Serialized data:", {
          bytes: Array.from(serialized),
          length: serialized.length,
          hex: Array.from(serialized)
            .map((b) => b.toString(16).padStart(2, "0"))
            .join(" "),
        });
        console.log("💰 Transaction details:", {
          platformFee: platformFee.toString(),
          totalAmount: totalAmount.toString(),
          CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.enrollInCourse,
        });
        console.groupEnd();

        // Submit transaction
        const operation = await account.callSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.enrollInCourse,
          parameter: args.serialize(),
          coins: totalAmount,
          fee: 100_000_000n,
          maxGas: 1_000_000_000n,
        });

        console.log("Transaction submitted:", operation.id);

        // Stage 2: Transaction submitted, waiting for confirmation
        toast.updatePending(
          "Transaction submitted!",
          `Waiting for blockchain confirmation...`,
          toastId
        );

        // Stage 3: Wait for final confirmation and poll for events
        // Wait for transaction status first (priority)
        const finalStatus = await operation.waitSpeculativeExecution();

        // Check transaction status first - this is the source of truth
        // Check for actual failure states instead of expecting specific success value
        if (finalStatus === OperationStatus.SpeculativeError ||
            finalStatus === OperationStatus.Error ||
            finalStatus === OperationStatus.NotFound) {
          throw new Error("Transaction failed on blockchain");
        }

        console.log("Transaction confirmed:", operation.id);

        // Try to get events, but don't fail if event polling has issues
        let eventResult;
        try {
          eventResult = await pollAsyncEvents(account, operation.id);

          // Check for contract execution errors in events
          if (eventResult.isError) {
            const errorMessage =
              extractErrorMessage(eventResult.events) ||
              "Contract execution failed";
            console.error("Contract execution error:", errorMessage);
            throw new Error(errorMessage);
          }

          console.log("Events:", eventResult.events);
        } catch (eventError) {
          // Transaction succeeded but event polling failed
          // This is not critical - log warning and continue
          console.warn("Event polling failed, but transaction succeeded:", eventError);
          eventResult = { isError: false, events: [] };
        }

        toast.showSuccess(
          "Successfully enrolled!",
          "You can now access the course content",
          toastId
        );
        return {
          success: true,
          operationId: operation.id,
          events: eventResult.events,
        };
      } catch (error) {
        console.error("Error enrolling in course:", error);
        toast.showError("Enrollment failed", error, toastId);
        throw error;
      }
    },
    [account, toast]
  );

  // Write function: Submit quiz
  const submitQuiz = useCallback(
    async (enrollmentId: number, moduleId: number, answers: number[]) => {
      if (!account) {
        throw new Error("Wallet not connected");
      }

      const toastId = toast.showPending("Submitting quiz...");

      try {
        // Serialize answers as u8 indices (0-based)
        const answersArgs = new Args().addU32(BigInt(answers.length));
        answers.forEach((answer) => answersArgs.addU8(BigInt(answer)));

        const args = new Args()
          .addU64(BigInt(enrollmentId))
          .addU8(BigInt(moduleId))
          .addUint8Array(answersArgs.serialize());

        const operation = await account.callSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.submitQuiz,
          parameter: args.serialize(),
          coins: 0n,
          fee: 100_000_000n,
          maxGas: 1_000_000_000n,
        });

        console.log("Quiz transaction submitted:", operation.id);
        toast.updatePending(
          "Transaction submitted!",
          "Waiting for confirmation...",
          toastId
        );

        // Wait for final confirmation and poll for events
        const [finalStatus, eventResult] = await Promise.all([
          operation.waitSpeculativeExecution(),
          pollAsyncEvents(account, operation.id),
        ]);

        // Check for contract execution errors in events
        if (eventResult.isError) {
          const errorMessage =
            extractErrorMessage(eventResult.events) || "Quiz submission failed";
          console.error("Contract execution error:", errorMessage);
          throw new Error(errorMessage);
        }

        // Check for actual failure states instead of expecting specific success value
        if (finalStatus === OperationStatus.SpeculativeError ||
            finalStatus === OperationStatus.Error ||
            finalStatus === OperationStatus.NotFound) {
          throw new Error("Quiz submission failed on blockchain");
        }

        console.log("Quiz submission confirmed:", operation.id);
        console.log("Events:", eventResult.events);
        toast.showSuccess(
          "Quiz submitted!",
          "Your answers have been recorded",
          toastId
        );
        return {
          success: true,
          operationId: operation.id,
          events: eventResult.events,
        };
      } catch (error) {
        console.error("Error submitting quiz:", error);
        toast.showError("Failed to submit quiz", error, toastId);
        throw error;
      }
    },
    [account, toast]
  );

  // Write function: Request refund
  const requestRefund = useCallback(
    async (enrollmentId: number) => {
      if (!account) {
        throw new Error("Wallet not connected");
      }

      const toastId = toast.showPending("Requesting refund...");

      try {
        const args = new Args().addU64(BigInt(enrollmentId));

        const operation = await account.callSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.requestRefund,
          parameter: args.serialize(),
          coins: 0n,
          fee: 100_000_000n,
          maxGas: 1_000_000_000n,
        });

        console.log("Refund transaction submitted:", operation.id);
        toast.updatePending(
          "Transaction submitted!",
          "Waiting for confirmation...",
          toastId
        );

        // Wait for final confirmation and poll for events
        const [finalStatus, eventResult] = await Promise.all([
          operation.waitSpeculativeExecution(),
          pollAsyncEvents(account, operation.id),
        ]);

        // Check for contract execution errors in events
        if (eventResult.isError) {
          const errorMessage =
            extractErrorMessage(eventResult.events) || "Refund request failed";
          console.error("Contract execution error:", errorMessage);
          throw new Error(errorMessage);
        }

        // Check for actual failure states instead of expecting specific success value
        if (finalStatus === OperationStatus.SpeculativeError ||
            finalStatus === OperationStatus.Error ||
            finalStatus === OperationStatus.NotFound) {
          throw new Error("Refund request failed on blockchain");
        }

        console.log("Refund request confirmed:", operation.id);
        console.log("Events:", eventResult.events);
        toast.showSuccess(
          "Refund requested!",
          "Your refund will be processed shortly",
          toastId
        );
        return {
          success: true,
          operationId: operation.id,
          events: eventResult.events,
        };
      } catch (error) {
        console.error("Error requesting refund:", error);
        toast.showError("Failed to request refund", error, toastId);
        throw error;
      }
    },
    [account, toast]
  );

  // Read function: Get quiz for a module
  const getQuiz = useCallback(
    async (courseId: number, moduleId: number): Promise<Quiz | null> => {
      try {
        const provider = await getReadOnlyProvider();
        const args = new Args()
          .addU64(BigInt(courseId))
          .addU8(BigInt(moduleId));

        const result = await provider.readSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.getQuiz,
          parameter: args.serialize(),
        });

        if (result.value && result.value.length > 0) {
          const quizArgs = new Args(result.value);
          return parseQuiz(quizArgs);
        }

        return null;
      } catch (error) {
        console.error("Error getting quiz:", error);
        return null;
      }
    },
    []
  );

  /**
   * Get the number of students enrolled in a course
   */
  const getCourseStudentCount = useCallback(
    async (courseId: number): Promise<number> => {
      console.log('🔍 [StudentCount] Fetching for courseId:', courseId);
      try {
        const provider = await getReadOnlyProvider();
        const args = new Args().addU64(BigInt(courseId));

        console.log('🔍 [StudentCount] Args serialized:', Array.from(args.serialize()));

        const result = await provider.readSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.getCourseStudentCount,
          parameter: args.serialize(),
        });

        console.log('🔍 [StudentCount] Raw result:', result);
        console.log('🔍 [StudentCount] result.value:', result?.value);

        if (result && typeof result === "object" && "value" in result) {
          // Le contrat retourne u64ToBytes (8 bytes bruts en little-endian)
          const value = result.value;

          // Convertir en Uint8Array si nécessaire
          const bytes = value instanceof Uint8Array
            ? value
            : new Uint8Array(Array.isArray(value) ? value : Object.values(value));

          console.log('🔍 [StudentCount] Bytes array:', Array.from(bytes));
          console.log('🔍 [StudentCount] Bytes length:', bytes.length);

          // Parse manuel little-endian u64 (8 bytes)
          let count = 0n;
          for (let i = 0; i < Math.min(8, bytes.length); i++) {
            count |= BigInt(bytes[i]) << BigInt(i * 8);
          }

          console.log('🔍 [StudentCount] Final count:', Number(count));
          return Number(count);
        }

        console.log('🔍 [StudentCount] No valid result, returning 0');
        return 0;
      } catch (error) {
        console.error('❌ [StudentCount] Error:', error);
        return 0;
      }
    },
    []
  );

  /**
   * Manually complete a course and mint certificate
   */
  const completeCourseManually = useCallback(
    async (enrollmentId: number) => {
      if (!account) {
        throw new Error("Wallet not connected");
      }

      const toastId = toast.showPending("Completing course...");

      try {
        const args = new Args().addU64(BigInt(enrollmentId));

        const operation = await account.callSC({
          target: CONTRACT_ADDRESS,
          func: CONTRACT_FUNCTIONS.completeCourseManually,
          parameter: args.serialize(),
          coins: 0n,
          fee: 100_000_000n,
          maxGas: 1_000_000_000n,
        });

        console.log("Complete course transaction submitted:", operation.id);
        toast.updatePending(
          "Transaction submitted!",
          "Waiting for confirmation...",
          toastId
        );

        // Wait for final confirmation and poll for events
        const [finalStatus, eventResult] = await Promise.all([
          operation.waitSpeculativeExecution(),
          pollAsyncEvents(account, operation.id),
        ]);

        console.log("Final status:", finalStatus);
        console.log("Events:", eventResult);

        // Check for contract execution errors in events
        if (eventResult.isError) {
          const errorMessage =
            extractErrorMessage(eventResult.events) || "Course completion failed";
          console.error("Contract execution error:", errorMessage);
          toast.showError("Failed to complete course", errorMessage, toastId);
          throw new Error(errorMessage);
        }

        // Check for success based on events (look for CourseCompleted event)
        const hasCourseCompletedEvent = eventResult.events?.some((event) =>
          event.data.startsWith("CourseCompleted:")
        );

        if (hasCourseCompletedEvent) {
          toast.showSuccess(
            "Course completed successfully! Certificate minted.",
            "Your certificate has been minted and is now available.",
            toastId
          );
          return { success: true, events: eventResult?.events || [] };
        } else {
          const errorMsg = "Course completion event not found";
          toast.showError("Failed to complete course", errorMsg, toastId);
          throw new Error(errorMsg);
        }
      } catch (error) {
        console.error("Error completing course:", error);
        toast.showError("Failed to complete course", error, toastId);
        throw error;
      }
    },
    [account, toast]
  );

  return {
    // Read functions
    getCourseInfo,
    getEnrollmentInfo,
    getStudentCourses,
    getCoursesByCategory,
    getAllCourses,
    getQuiz, // NEW
    getCourseStudentCount,

    // Write functions
    createCourse,
    enrollInCourse,
    submitQuiz,
    completeCourseManually,
    requestRefund,
  };
};
