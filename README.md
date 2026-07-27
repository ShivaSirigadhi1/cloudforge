# CloudForge

> Production-grade microservices CI/CD automation platform built with Node.js, Docker, Terraform, GitHub Actions, and AWS ECS.

[![CI Pipeline](https://github.com/your-username/cloudforge/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/cloudforge/actions/workflows/ci.yml)
[![Deploy Staging](https://github.com/your-username/cloudforge/actions/workflows/deploy-staging.yml/badge.svg)](https://github.com/your-username/cloudforge/actions/workflows/deploy-staging.yml)
[![Security Scan](https://github.com/your-username/cloudforge/actions/workflows/security.yml/badge.svg)](https://github.com/your-username/cloudforge/actions/workflows/security.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Architecture

```
                         ┌─────────────────────────────────┐
                         │        GitHub Actions            │
                         │  ┌─────┐ ┌─────┐ ┌─────┐ ┌────┐│
                         │  │Lint │→│Test │→│Docker│→│Deploy│
                         │  └─────┘ └─────┘ └─────┘ └────┘│
                         └─────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                        AWS Infrastructure                        │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                      ALB (Ingress)                        │   │
│  │                    cloudforge.example.com                  │   │
│  └───────────────────────────┬──────────────────────────────┘   │
│                              │                                   │
│  ┌───────────┬───────────────┼───────────────┬──────────────┐   │
│  │           │               │               │              │   │
│  ▼           ▼               ▼               ▼              │   │
│ ┌─────────┐┌─────────┐┌───────────┐┌──────────────────┐    │   │
│ │  API    ││  Auth   ││   User    ││  Notification    │    │   │
│ │ Gateway ││ Service ││  Service  ││    Service       │    │   │
│ │ :3000   ││ :3001   ││  :3002    ││    :3003         │    │   │
│ └─────────┘└─────────┘└───────────┘└──────────────────┘    │   │
│      │          │           │               │               │   │
│      └──────────┴───────────┴───────────────┘               │   │
│                        │                                      │   │
│          ┌─────────────┴─────────────┐                       │   │
│          ▼                           ▼                       │   │
│  ┌──────────────┐           ┌──────────────┐                 │   │
│  │  PostgreSQL   │           │    Redis     │                 │   │
│  │  (RDS)        │           │ (ElastiCache)│                 │   │
│  └──────────────┘           └──────────────┘                 │   │
└─────────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Runtime** | Node.js 22 | Application runtime |
| **Framework** | Express.js | HTTP server |
| **Database** | PostgreSQL 16 (RDS) | Persistent storage |
| **Cache** | Redis 7 (ElastiCache) | Session & caching |
| **Containers** | Docker | Application packaging |
| **Orchestration** | AWS ECS Fargate | Container orchestration |
| **IaC** | Terraform | Infrastructure as Code |
| **CI/CD** | GitHub Actions | Automated pipelines |
| **Registry** | AWS ECR | Container registry |
| **Load Balancer** | AWS ALB | Traffic routing |
| **Secrets** | AWS SSM | Secret management |
| **Monitoring** | CloudWatch + X-Ray | Observability |
| **Security** | Trivy + npm audit | Vulnerability scanning |
| **Dependencies** | Dependabot | Auto-updates |

## Project Structure

```
CI_CD_Automation/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                  # Main CI pipeline
│   │   ├── deploy-staging.yml      # Auto-deploy to staging
│   │   ├── deploy-production.yml   # Manual approval + deploy
│   │   ├── rollback.yml            # Emergency rollback
│   │   ├── security.yml            # Security scanning
│   │   ├── health-monitor.yml      # Scheduled health checks
│   │   └── auto-merge.yml          # Dependabot auto-merge
│   ├── dependabot.yml              # Dependency updates
│   └── CODEOWNERS                  # Required reviewers
├── services/
│   ├── api-gateway/                # Routes & auth validation
│   ├── auth-service/               # JWT authentication
│   ├── user-service/               # User management
│   └── notification-service/       # Email notifications
├── infrastructure/
│   └── terraform/
│       ├── main.tf                 # Root configuration
│       ├── modules/
│       │   ├── vpc/                # Network infrastructure
│       │   ├── ecs/                # Container orchestration
│       │   ├── rds/                # PostgreSQL database
│       │   ├── elasticache/        # Redis cache
│       │   ├── ecr/                # Container registry
│       │   └── ssm/                # Secret management
│       └── environments/
│           ├── staging/
│           └── production/
├── scripts/
│   ├── init-db.sql                 # Database schema
│   └── setup.sh                    # Project bootstrap
├── docker-compose.yml              # Local development
└── docs/
    ├── ARCHITECTURE.md             # System design
    ├── PIPELINE.md                 # CI/CD documentation
    └── DECISIONS.md                # ADRs
```

## Quick Start

### Prerequisites

- Node.js 22+
- Docker & Docker Compose
- AWS CLI (for deployment)
- Terraform 1.6+ (for infrastructure)

### Local Development

```bash
# Clone the repository
git clone https://github.com/your-username/cloudforge.git
cd cloudforge

# Start all services with Docker
docker-compose up --build

# Services available at:
# API Gateway:     http://localhost:3000
# Auth Service:    http://localhost:3001
# User Service:    http://localhost:3002
# Notification:    http://localhost:3003
# PostgreSQL:      localhost:5432
# Redis:           localhost:6379
```

### API Endpoints

```bash
# Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get user profile (requires JWT)
curl http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Send notification
curl -X POST http://localhost:3000/api/notifications/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"userId":"USER_ID","type":"email","subject":"Welcome!","body":"<h1>Hello!</h1>"}'
```

### Running Tests

```bash
# Run all tests
npm test

# Run specific service tests
npx jest --config services/auth-service/jest.config.js

# Run with coverage
npm test -- --coverage
```

## CI/CD Pipeline

The pipeline runs on every PR and push to `main`:

```
PR Created
    │
    ▼
┌─────────────────────────────────────┐
│         Parallel Quality Gates       │
│                                      │
│  ┌─────────┐  ┌──────────────────┐  │
│  │  Lint   │  │  Unit Tests (x4) │  │
│  │  Format │  │  Auth/User/Notif │  │
│  │         │  │  /Gateway        │  │
│  └─────────┘  └──────────────────┘  │
│                                      │
│  ┌──────────────────────────────────┐│
│  │  Integration Tests (PostgreSQL)  ││
│  └──────────────────────────────────┘│
└─────────────────────────────────────┘
    │ (all pass)
    ▼
┌─────────────────────────────────────┐
│     Docker Build + Push to ECR      │
│     (only on main branch push)      │
└─────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│     Deploy to Staging (auto)        │
│     Health Check Verification       │
└─────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│     Deploy to Production (manual)   │
│     Approval Gate Required          │
│     Automatic Rollback on Failure   │
└─────────────────────────────────────┘
```

### Required GitHub Secrets

| Secret | Description |
|--------|-------------|
| `AWS_ACCESS_KEY_ID` | AWS IAM access key |
| `AWS_SECRET_ACCESS_KEY` | AWS IAM secret key |

### Required GitHub Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `AWS_REGION` | AWS region | `us-east-1` |
| `PROJECT_NAME` | Project name | `cloudforge` |
| `AWS_ACCOUNT_ID` | AWS account ID | - |

## Infrastructure Deployment

```bash
# Initialize Terraform
cd infrastructure/terraform/environments/staging
terraform init

# Plan changes
terraform plan -var="aws_account_id=YOUR_ACCOUNT" -var="db_password=SECRET" -var="jwt_secret=SECRET"

# Apply changes
terraform apply -var="aws_account_id=YOUR_ACCOUNT" -var="db_password=SECRET" -var="jwt_secret=SECRET"
```

## Security Features

- **Container scanning** with Trivy on every build
- **npm audit** for dependency vulnerabilities
- **Secret detection** with TruffleHog
- **Dependabot** for automated dependency updates
- **JWT authentication** with secure token handling
- **Rate limiting** on API Gateway
- **Security headers** via Helmet.js
- **Non-root Docker containers**
- **AWS SSM** for secret management

## Monitoring

- **Health checks** on every service (`/health`, `/ready`)
- **CloudWatch logs** for all services
- **X-Ray tracing** for request tracking
- **Automated health monitoring** every 5 minutes
- **GitHub Issues** created automatically on failures

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see [LICENSE](LICENSE) for details.
