# =============================================================================
# CloudForge - Branch Protection Rules
# =============================================================================
# Configure these rules in GitHub Settings > Branches > Branch protection rules
# for the 'main' branch.
# =============================================================================

# Branch: main
# ----
# ✅ Require pull request reviews before merging
#    - Required approving reviews: 1
#    - Dismiss stale pull request approvals when new commits are pushed
#    - Require review from Code Owners
#
# ✅ Require status checks to pass before merging
#    - Required status checks:
#      - Lint
#      - Test - Auth Service
#      - Test - User Service
#      - Test - Notification Service
#      - Test - API Gateway
#      - Integration Tests
#      - CI Complete
#    - Require branches to be up to date before merging
#
# ✅ Require conversation resolution before merging
#
# ✅ Require linear history (enables squash merge)
#
# ❌ Do not allow force pushes
#
# ❌ Do not allow deletions
#
# ✅ Require signed commits (optional but recommended)
#
# ✅ Include administrators (enforce rules for admins too)
