# CI/CD Pipeline Documentation

## Overview

CloudForge uses GitHub Actions for continuous integration and deployment. The pipeline enforces quality gates at every stage.

## Pipeline Stages

### 1. Code Quality (Lint)
- **Tool:** ESLint + Prettier
- **Triggers:** Every PR and push
- **Checks:**
  - Code style consistency
  - formatting validation
  - Common error detection

### 2. Unit Testing
- **Tool:** Jest
- **Coverage threshold:** 80%
- **Services tested in parallel:**
  - Auth Service
  - User Service
  - Notification Service
  - API Gateway

### 3. Integration Testing
- **Tool:** Jest + Supertest
- **Database:** PostgreSQL (GitHub Actions service)
- **Checks:**
  - Database operations
  - API endpoint behavior
  - Error handling

### 4. Docker Build
- **Tool:** Docker Buildx
- **Features:**
  - Multi-stage builds
  - Layer caching
  - ECR push with SHA tag
  - Latest tag update

### 5. Security Scanning
- **Tool:** Trivy + npm audit
- **Checks:**
  - Container vulnerabilities
  - Dependency vulnerabilities
  - Secret detection

### 6. Deployment
- **Staging:** Auto-deploy on main merge
- **Production:** Manual approval required
- **Strategy:** Blue-green with rollback

## Workflow Files

### ci.yml - Main CI Pipeline
```yaml
triggers:
  - pull_request (main)
  - push (main)

jobs:
  lint          # ESLint + Prettier
  test-*        # Unit tests (4 parallel jobs)
  integration   # Integration tests
  docker-build  # Build and push images
  security      # Vulnerability scanning
```

### deploy-staging.yml
```yaml
triggers:
  - workflow_run (CI Pipeline success)

jobs:
  deploy        # Update ECS services
  health-check  # Verify deployment
```

### deploy-production.yml
```yaml
triggers:
  - workflow_dispatch (manual)

inputs:
  version: commit SHA to deploy
  skip_approval: emergency deploy flag

jobs:
  pre-check    # Verify images exist
  approval     # GitHub environment approval
  deploy       # Update production ECS
  verify       # Health check
  rollback     # Auto-rollback on failure
```

### rollback.yml
```yaml
triggers:
  - workflow_dispatch (manual)

inputs:
  version: target version
  environment: staging/production

jobs:
  rollback      # Deploy previous version
  verify        # Health check
```

## Quality Gates

No change can be merged unless:

1. ✅ Lint passes
2. ✅ All unit tests pass
3. ✅ Integration tests pass
4. ✅ Code review approved
5. ✅ Branch is up to date

## Environment Promotion

```
Feature Branch
      │
      ▼
  Pull Request → CI runs all checks
      │
      ▼ (merge)
  Main Branch → CI runs + Docker build
      │
      ▼ (auto)
  Staging → Deploy + Health check
      │
      ▼ (manual approval)
  Production → Deploy + Verify + Rollback
```

## Rollback Procedures

### Automatic Rollback
- Triggered on deployment failure
- Reverts to previous task definition
- Waits for service stabilization

### Manual Rollback
1. Go to Actions → Rollback
2. Select environment
3. Enter target version (commit SHA)
4. Execute rollback

## Monitoring Deployments

### GitHub UI
- Actions tab shows pipeline status
- Deployment status on main branch
- Environment protection rules

### AWS Console
- ECS cluster status
- Service health
- Task definition history
- CloudWatch logs

## Secrets Management

| Secret | Location | Purpose |
|--------|----------|---------|
| AWS Credentials | GitHub Secrets | AWS API access |
| JWT Secret | AWS SSM | Token signing |
| DB Password | AWS SSM | Database access |
| SMTP Credentials | AWS SSM | Email sending |
