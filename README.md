# 🎓 LearnChain - Decentralized Learning Platform on Massa

LearnChain is the first fully autonomous decentralized learning management system (LMS) built on Massa blockchain. It leverages Massa's unique **Autonomous Smart Contracts (ASCs)** to create a truly hands-off educational experience where courses unlock automatically, quizzes are graded on-chain, and certificates are minted as NFTs—all without manual intervention.

## 🌟 Key Features

### 1. **Autonomous Learning Progression**
- **Auto-unlock modules** based on schedule (no manual triggers)
- **Automated quiz grading** on-chain
- **Auto-certification** upon course completion
- **Inactivity reminders** sent automatically

### 2. **On-Chain Credentials**
- **NFT Certificates** with verifiable credentials
- **Badges & Achievements** (Perfect Scholar, Speed Demon, etc.)
- **Public verification** system
- **Tamper-proof** proof of completion

### 3. **Creator-Friendly**
- **90% revenue share** (vs 50% on traditional platforms)
- **No intermediaries** - direct payments
- **Built-in analytics** for course performance
- **Easy course builder** interface

### 4. **Student Benefits**
- **Own your credentials** forever (NFTs)
- **Transparent pricing** with clear platform fees (10%)
- **Automatic refunds** within 7 days (if < 20% completed)
- **Gamified learning** with badges and ranks

## 🏗️ Architecture

```
LearnChain/
├── contract/                     # Massa Smart Contracts (AssemblyScript)
│   ├── contracts/
│   │   └── LearnChain.ts        # Main contract
│   ├── structs/                 # Data structures
│   │   ├── Course.ts
│   │   ├── Enrollment.ts
│   │   ├── Certificate.ts
│   │   ├── Module.ts
│   │   ├── Quiz.ts
│   │   ├── Question.ts
│   │   └── Badge.ts
│   ├── helpers/                 # Utilities
│   │   ├── constants.ts
│   │   ├── enums.ts
│   │   └── utils.ts
│   └── storage/                 # Storage functions
│       └── storage.ts
│
└── frontend/                    # React Frontend (TypeScript)
    ├── src/
    │   ├── components/          # React components (to be implemented)
    │   ├── hooks/               # Custom React hooks
    │   ├── stores/              # State management (Zustand)
    │   └── utils/               # Frontend utilities
    └── package.json

```

## 🔑 Core Smart Contract Functions

### Course Management
- `createCourse()` - Create a new course with modules and quizzes
- `enrollInCourse()` - Enroll and pay for a course
- `submitQuiz()` - Submit quiz answers for grading

### Autonomous Functions (ASCs)
- `unlockNextModule()` - Called automatically to unlock modules
- `sendInactivityReminder()` - Automated reminder after 7 days inactivity
- `checkRefundEligibility()` - Automatic refund window management

### Certification
- `completeEnrollment()` - Triggered when all modules completed
- `mintCertificate()` - Mint NFT certificate with badges

## 📊 Data Structures

### Course
```typescript
{
  courseId: u64,
  creator: Address,
  title: string,
  modules: Module[],
  price: u256,
  category: CourseCategory,
  level: CourseLevel,
  totalEnrollments: u64,
  // ... more fields
}
```

### Enrollment
```typescript
{
  enrollmentId: u64,
  student: Address,
  courseId: u64,
  currentModuleIndex: u8,
  modulesCompleted: u8[],
  quizScores: Map<u8, u8>,
  status: EnrollmentStatus,
  certificateTokenId: u64,
  // ... more fields
}
```

### Certificate (NFT)
```typescript
{
  tokenId: u64,
  student: Address,
  courseId: u64,
  finalScore: u8,
  rank: CertificateRank, // Pass/Merit/Distinction
  badges: Badge[],
  credentialHash: string, // For verification
  // ... more fields
}
```

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- npm or pnpm
- Massa wallet

### Installation

#### 1. Install Smart Contract Dependencies
```bash
cd contract
npm install
```

#### 2. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### Development

#### Run Frontend Development Server
```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173`

#### Build Smart Contracts
```bash
cd contract
npm run build
```

This will compile the AssemblyScript contracts to WebAssembly (`.wasm` files).

## 🎯 Unique Value Propositions

### vs Traditional Platforms (Udemy, Coursera)
| Feature | LearnChain | Udemy | Coursera |
|---------|-----------|-------|----------|
| Creator Revenue | **90%** | 50% | 30-60% |
| Credentials | **NFT (verifiable)** | PDF | PDF |
| Autonomous | **Yes (ASCs)** | No | No |
| Decentralized | **Yes** | No | No |

### vs Other Web3 Education Platforms
| Feature | LearnChain | 101.xyz | Others |
|---------|-----------|---------|--------|
| Auto-progression | **✅ Fully autonomous** | ❌ Manual | ❌ Manual |
| Auto-grading | **✅ On-chain** | ⚠️ Partial | ⚠️ Partial |
| Auto-certification | **✅ Yes** | ❌ Manual | ❌ Manual |
| Deferred Calls | **✅ Native ASCs** | ❌ Requires bots | ❌ Requires bots |

## 💡 Why Massa?

LearnChain is **only possible** on Massa because of **Autonomous Smart Contracts (ASCs)**:

- ✅ **No external bots** needed to trigger module unlocks
- ✅ **No Chainlink Keepers** or similar centralized services
- ✅ **Lower costs** - no recurring bot fees
- ✅ **Truly decentralized** - no off-chain dependencies
- ✅ **Predictable execution** - built into the blockchain

On Ethereum, Polygon, or other chains, this would require:
- Centralized bots (single point of failure)
- Gelato Network or Chainlink Keepers (expensive, recurring costs)
- Complex off-chain infrastructure

**Massa's ASCs make LearnChain possible** with zero infrastructure beyond the blockchain itself.

## 🎮 Demo Scenario (For Hackathon)

1. **Create Course** - Creator uploads "Massa Smart Contracts 101" (3 modules)
2. **Student Enrolls** - Pays 50 MAS + 5 MAS platform fee
3. **Module 1** - Immediately accessible, complete video + quiz
4. **Auto-Unlock** - Module 2 unlocks automatically after 3 days (ASC)
5. **Progression** - Student completes all modules
6. **Auto-Certification** - NFT certificate minted automatically
7. **Verification** - Public URL to verify certificate authenticity

## 🔮 Roadmap

### Phase 1: MVP (Current - Hackathon)
- ✅ Core smart contracts structure
- ✅ Course, Enrollment, Certificate structs
- ✅ Basic autonomous functions
- 🚧 Simple frontend interface
- 🚧 Demo with 3 sample courses

### Phase 2: Beta (Post-Hackathon)
- Live cohorts (synchronized start dates)
- Discussion forums (on-chain)
- Integrated code playground for practice
- Mobile app
- Advanced analytics for creators

### Phase 3: Production
- Multi-language support
- AI tutoring integration
- Peer review system
- Job board (certificate-gated)
- Corporate training programs

## 🏆 Hackathon Highlights

### Technical Innovation
1. **First LMS with 100% autonomous progression** - showcases ASCs
2. **On-chain quiz grading** - no off-chain verification
3. **Automated NFT certification** - minted upon completion
4. **Zero infrastructure** - no bots, no servers, just blockchain

### Business Impact
- **Empowers creators** with 90% revenue share
- **Reduces costs** for students (no platform overhead)
- **Verifiable credentials** solve fake certificate problem
- **Global accessibility** - no geographical restrictions

### Massa Ecosystem Value
- **Perfect showcase** of ASC capabilities
- **Educational infrastructure** for Massa itself
- **Onboarding tool** for new developers
- **Composable** - other dApps can integrate

## 📝 Smart Contract Details

### Gas Optimization
- Serialization with `@massalabs/as-types`
- Efficient storage with indexed keys
- Batch operations where possible

### Security Considerations
- Quiz answers stored as hashes (privacy)
- Refund logic with time and completion constraints
- Course ownership verified
- No re-entrancy vulnerabilities

### Testing Strategy ✅
- ✅ **Unit tests** for struct serialization (Course, Enrollment, Certificate)
- ✅ **Utility tests** for helper functions (bytesToHex, calculatePercentage)
- ✅ **Storage tests** for key builders
- ✅ **Frontend tests** for config utilities (8/8 passing)
- 📋 **Integration tests** documented for post-deployment
- 🔄 **Manual testing** scenarios defined

#### Test Results
```bash
# Smart Contract Tests
contract/tests/
├── structs.spec.ts      # 7 tests - Serialization
├── utils.spec.ts        # 6 tests - Utilities
├── storage.spec.ts      # 6 tests - Storage keys
└── integration.md       # 8 scenarios documented

# Frontend Tests (Vitest)
frontend/src/tests/
├── config.test.ts       # ✅ 8/8 passing
├── hooks.test.tsx       # 6 tests defined
└── components.test.tsx  # 10 tests defined
```

## 🤝 Contributing

This project is open for contributions! Areas where help is needed:

- Frontend development (React components)
- UI/UX design
- Smart contract optimizations
- Testing and QA
- Documentation

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- **Massa Labs** for the incredible ASC technology
- **Salarium** project for smart contract patterns inspiration
- **Hackathon organizers** for this opportunity

## 📞 Contact

- **Twitter**: [@LearnChainMassa](https://twitter.com/learnchain) (coming soon)
- **Discord**: Join our community (coming soon)
- **Email**: hello@learnchain.massa (coming soon)

---

**Built with ❤️ on Massa Blockchain**

*LearnChain - Learn. Earn Credentials. Own Forever.*
