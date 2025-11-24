#!/bin/bash

echo "Restoring original contract files..."

# Restore files from git
git show HEAD:contract/assembly/contracts/LearnChain.ts > assembly/contracts/LearnChain.ts
git show HEAD:contract/assembly/structs/Course.ts > assembly/structs/Course.ts
git show HEAD:contract/assembly/structs/Module.ts > assembly/structs/Module.ts
git show HEAD:contract/assembly/structs/Quiz.ts > assembly/structs/Quiz.ts
git show HEAD:contract/assembly/structs/Question.ts > assembly/structs/Question.ts
git show HEAD:contract/assembly/structs/Certificate.ts > assembly/structs/Certificate.ts
git show HEAD:contract/assembly/structs/Enrollment.ts > assembly/structs/Enrollment.ts

echo "Files restored successfully!"
