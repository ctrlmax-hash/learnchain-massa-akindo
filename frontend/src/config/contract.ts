// Smart contract configuration

// Latest deployed contract address
export const CONTRACT_ADDRESS =
  "AS12Xk4a1YcSxVqZMxP5c48CfNbosvZCTyVxhzkghKz7JWW9oQHwS";

// Massa network configuration
export const MASSA_NETWORK = {
  buildnet: {
    rpcUrl: "https://buildnet.massa.net/api/v2",
    chainId: 77658366n,
    explorer: "https://buildnet-explorer.massa.net",
  },
  mainnet: {
    rpcUrl: "https://mainnet.massa.net/api/v2",
    chainId: 77658377n,
    explorer: "https://explorer.massa.net",
  },
};

// Current network (change to mainnet for production)
export const CURRENT_NETWORK = "buildnet" as const;

export const NETWORK_CONFIG = MASSA_NETWORK[CURRENT_NETWORK];

// Contract function names
export const CONTRACT_FUNCTIONS = {
  // Write functions
  createCourse: "createCourse",
  enrollInCourse: "enrollInCourse",
  submitQuiz: "submitQuiz",
  completeCourseManually: "completeCourseManually",
  requestRefund: "requestRefund",
  unlockNextModule: "unlockNextModule",
  sendInactivityReminder: "sendInactivityReminder",
  checkRefundEligibility: "checkRefundEligibility",

  // Read functions
  getCourseInfo: "getCourseInfo",
  getEnrollmentInfo: "getEnrollmentInfo",
  getStudentCourses: "getStudentCourses",
  getCreatorCourses: "getCreatorCourses",
  getCoursesByCategory: "getCoursesByCategory",
  getQuiz: "getQuiz", // NEW - get quiz separately for a module
  getCourseStudentCount: "getCourseStudentCount",

  // Debug functions
  debugEnrollmentExists: "debugEnrollmentExists",
  debugGetRawEnrollmentData: "debugGetRawEnrollmentData",
  debugListEnrollmentKeys: "debugListEnrollmentKeys",
  debugGetEnrollmentCounter: "debugGetEnrollmentCounter",
} as const;

// UI Constants
export const CATEGORY_LABELS: Record<number, string> = {
  0: "Smart Contracts",
  1: "DeFi",
  2: "NFT",
  3: "Game Development",
  4: "Security",
  5: "Data Science",
  6: "Other",
};

export const LEVEL_LABELS: Record<number, string> = {
  0: "Beginner",
  1: "Intermediate",
  2: "Advanced",
  3: "Expert",
};

// Convert nanoMAS to MAS for display
export const fromNanoMAS = (nanoMAS: bigint | string): string => {
  const value = typeof nanoMAS === "string" ? BigInt(nanoMAS) : nanoMAS;
  const mas = Number(value) / 1e9;
  return mas.toFixed(2);
};

// Convert MAS to nanoMAS for contract calls
export const toNanoMAS = (mas: number): bigint => {
  return BigInt(Math.floor(mas * 1e9));
};
