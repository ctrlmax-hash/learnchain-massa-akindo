/**
 * Debug Storage Script
 *
 * This script reads the contract storage directly to diagnose issues
 * with course indexing and storage.
 */

import { IBaseContract } from "@dusalabs/sdk";
import { Account, Web3Provider, Args } from "@massalabs/massa-web3";
import { CONTRACT_ADDRESS } from "../config/contract";

// Create read-only client
const RPC_URL = "https://buildnet.massa.net/api/v2";

// Initialize read-only client singleton
let readOnlyClientInstance: any = null;

/**
 * Initialize read-only client
 */
export async function initReadOnlyClient() {
  if (!readOnlyClientInstance) {
    const baseKeyPair = await Account.generate();
    readOnlyClientInstance = Web3Provider.fromRPCUrl(RPC_URL, baseKeyPair);
  }
  return readOnlyClientInstance;
}

/**
 * Read a specific storage key
 */
export async function readStorageKey(key: string): Promise<Uint8Array | null> {
  const client = await initReadOnlyClient();
  const baseContract = new IBaseContract(CONTRACT_ADDRESS, client);

  try {
    console.log(`🔍 Reading storage key: "${key}"`);
    const result = await baseContract.extract([key]);

    if (!result[0] || result[0].length === 0) {
      console.log(`❌ Key "${key}" not found or empty`);
      return null;
    }

    console.log(`✅ Key "${key}" found:`, result[0]);
    console.log(`   Length: ${result[0].length} bytes`);
    console.log(`   First 20 bytes:`, Array.from(result[0].slice(0, 20)));
    return result[0];
  } catch (error) {
    console.error(`❌ Error reading key "${key}":`, error);
    return null;
  }
}

/**
 * Read and parse category index
 */
export async function readCategoryIndex(category: number): Promise<number[]> {
  const key = `CATEGORY_INDEX:${category}`;
  console.log(`\n📊 === Reading Category ${category} Index ===`);
  console.log(`🔑 Storage key: "${key}"`);

  const data = await readStorageKey(key);

  if (!data) {
    console.log(`❌ Category ${category} index is empty or not found`);
    return [];
  }

  try {
    const args = new Args(data);
    const count = Number(args.nextU32());

    console.log(`✅ Found ${count} courses in category ${category}`);

    const courseIds: number[] = [];
    for (let i = 0; i < count; i++) {
      const courseId = Number(args.nextU64());
      console.log(`  📚 Course ${i + 1}: ID = ${courseId}`);
      courseIds.push(courseId);
    }

    return courseIds;
  } catch (error) {
    console.error(`❌ Error parsing category index:`, error);
    return [];
  }
}

/**
 * Read a course from storage
 */
export async function readCourse(courseId: number): Promise<any> {
  const key = `COURSE:${courseId}`;
  console.log(`\n📚 === Reading Course ${courseId} ===`);
  console.log(`🔑 Storage key: "${key}"`);

  const data = await readStorageKey(key);

  if (!data) {
    console.log(`❌ Course ${courseId} not found`);
    return null;
  }

  console.log(`✅ Course ${courseId} found! Data length: ${data.length} bytes`);

  // Try to parse basic info
  try {
    const args = new Args(data);
    const id = args.nextU64();
    const creator = args.nextString();
    const title = args.nextString();
    const description = args.nextString();

    console.log(`📚 Course Info:`);
    console.log(`   ID: ${id}`);
    console.log(`   Creator: ${creator}`);
    console.log(`   Title: ${title}`);
    console.log(`   Description: ${description.substring(0, 50)}...`);

    return { id, creator, title, description };
  } catch (error) {
    console.error(`❌ Error parsing course:`, error);
    return null;
  }
}

/**
 * Test different key formats
 */
export async function testKeyFormats(courseId: number = 1) {
  console.log(`\n🔍 === Testing Different Storage Key Formats ===`);

  const formats = [
    `COURSE:${courseId}`,
    `COURSE::${courseId}`,
    `COURSE_${courseId}`,
    `course:${courseId}`,
  ];

  for (const key of formats) {
    const data = await readStorageKey(key);
    if (data) {
      console.log(`✅ FOUND with format: "${key}"`);
    }
  }

  // Test category formats
  console.log(`\n🔍 Testing Category Index Formats:`);
  const catFormats = [
    `CATEGORY_INDEX:0`,
    `CATEGORY_INDEX::0`,
    `CATEGORY_INDEX_0`,
    `category_index:0`,
  ];

  for (const key of catFormats) {
    const data = await readStorageKey(key);
    if (data) {
      console.log(`✅ FOUND with format: "${key}"`);
    }
  }
}

/**
 * Comprehensive storage diagnostic
 */
export async function diagnoseStorage() {
  console.log("🔍 ===== STORAGE DIAGNOSTIC START =====");
  console.log(`📝 Contract Address: ${CONTRACT_ADDRESS}`);
  console.log(`📡 RPC URL: ${RPC_URL}`);
  console.log("");

  // 1. Try to read course 1 directly with different formats
  console.log("📋 Step 1: Testing different key formats...");
  await testKeyFormats(1);
  console.log("");

  // 2. Try to read category 0 (SmartContracts)
  console.log("📋 Step 2: Reading Category 0 (Smart Contracts) index...");
  const cat0Courses = await readCategoryIndex(0);
  console.log("");

  // 3. Try to read course 1 with the standard format
  console.log("📋 Step 3: Reading Course 1 with standard format...");
  const course1 = await readCourse(1);
  console.log("");

  // 4. Summary
  console.log("📊 === DIAGNOSTIC SUMMARY ===");
  if (cat0Courses.length > 0) {
    console.log(`✅ Category 0 index is populated with ${cat0Courses.length} course(s)`);
  } else {
    console.log(`❌ Category 0 index is EMPTY`);
  }

  if (course1) {
    console.log(`✅ Course 1 exists in storage`);
  } else {
    console.log(`❌ Course 1 NOT found in storage`);
  }

  console.log("");
  console.log("🔍 ===== STORAGE DIAGNOSTIC END =====");

  return {
    categoryIndexPopulated: cat0Courses.length > 0,
    course1Exists: course1 !== null,
    categoryIndexCourses: cat0Courses,
    course1Data: course1,
  };
}

// Export as window function for console access
if (typeof window !== "undefined") {
  (window as any).debugStorage = {
    readStorageKey,
    readCategoryIndex,
    readCourse,
    testKeyFormats,
    diagnoseStorage,
  };

  console.log("✅ Debug storage utilities loaded!");
  console.log("💡 Usage:");
  console.log("   await window.debugStorage.diagnoseStorage()");
  console.log("   await window.debugStorage.readCourse(1)");
  console.log("   await window.debugStorage.readCategoryIndex(0)");
}
