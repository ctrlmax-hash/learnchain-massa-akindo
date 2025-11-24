# LearnChain Tests

## Test Strategy

Due to the complexity of testing AssemblyScript smart contracts that depend on Massa SDK (which requires blockchain context), we've adopted a pragmatic testing approach:

### 1. **Struct Serialization Tests** ✅
- Test that all data structures (Course, Enrollment, Certificate, etc.) can serialize and deserialize correctly
- Verify data integrity through serialization round-trips

### 2. **Utility Function Tests** ✅
- Test pure functions in `helpers/utils.ts`
- Test storage key builders
- Test calculation functions

### 3. **Business Logic Validation** ✅
- Manual validation of key business rules:
  - Platform fee calculation (10%)
  - Refund eligibility (7 days, <20% completion)
  - Quiz scoring logic
  - Certificate rank determination

### 4. **Integration Testing** 🔄
- After deployment: Test on Massa testnet
- Use `massa-web3` to call contract functions
- Verify state changes and events

## Running Tests

```bash
# Run struct serialization tests
npm test

# Build contract first
npm run build
```

## Manual Test Scenarios

After deployment, test these scenarios:

1. **Course Creation**
   - Create course with valid data
   - Verify course is stored correctly
   - Check creator index is updated

2. **Enrollment Flow**
   - Enroll with correct payment (price + 10% fee)
   - Verify enrollment record created
   - Check student index updated

3. **Quiz Submission**
   - Submit correct answers
   - Submit wrong answers
   - Verify score calculation
   - Check module completion

4. **Refund Request**
   - Request refund within 7 days, <20% progress ✓
   - Request refund after 7 days (should fail) ✗
   - Request refund with >20% progress (should fail) ✗

5. **Course Completion**
   - Complete all modules
   - Verify certificate minted
   - Check badges awarded

## Test Coverage

| Component | Coverage | Method |
|-----------|----------|--------|
| Data Structures | ✅ High | Serialization tests |
| Storage Layer | ✅ High | Key validation |
| Utilities | ✅ High | Unit tests |
| Business Logic | 🔄 Manual | Testnet validation |
| Payment Flow | 🔄 Manual | Testnet validation |
| ASC Functions | 🔄 Manual | Testnet validation |

## Known Limitations

- Cannot mock Massa SDK (Context, Storage, etc.) in AssemblyScript tests
- Full integration tests require deployed contract on testnet
- ASC (Autonomous Smart Contract) functions need real blockchain time
