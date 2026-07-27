# System Architecture

## Overview

CloudForge is a microservices-based platform designed to demonstrate production-grade CI/CD automation. The system consists of four independent services communicating through an API Gateway.

## Service Communication

```
Client Request
      │
      ▼
┌─────────────────────────────────────┐
│           API Gateway               │
│                                      │
│  1. Rate Limiting                   │
│  2. JWT Validation                  │
│  3. Request Routing                 │
└─────────────────────────────────────┘
      │
      ├──────────────────────────────┐
      │                              │
      ▼                              ▼
┌─────────────┐              ┌─────────────┐
│ Auth Service│              │User Service │
│             │              │             │
│ - Login     │              │ - CRUD      │
│ - Register  │              │ - Profile   │
│ - Verify    │              │ - Search    │
└─────────────┘              └─────────────┘
                                    │
                                    ▼
                           ┌─────────────┐
                           │Notification │
                           │  Service    │
                           │             │
                           │ - Email     │
                           │ - In-App    │
                           └─────────────┘
```

## Data Flow

### Authentication Flow

```
1. Client → POST /api/auth/register
   { email, password, name }

2. Auth Service:
   - Validate input (Zod)
   - Check for existing user
   - Hash password (bcrypt, 12 rounds)
   - Insert into PostgreSQL
   - Generate JWT (7-day expiry)
   - Return { userId, email, token }

3. Client → POST /api/auth/login
   { email, password }

4. Auth Service:
   - Validate credentials
   - Compare password hash
   - Generate JWT
   - Return { userId, email, token }

5. Client → GET /api/users/me
   Header: Authorization: Bearer <jwt>

6. API Gateway:
   - Extract JWT from header
   - Verify signature
   - Forward to User Service with user context
```

### Notification Flow

```
1. Client → POST /api/notifications/send
   { userId, type, subject, body }

2. Notification Service:
   - Validate input
   - Store in PostgreSQL (status: pending)
   - If email type:
     - Fetch user email from User Service
     - Send via SMTP (nodemailer)
     - Update status to 'sent' or 'failed'
   - If in-app:
     - Mark as 'sent' immediately
   - Return { id, status }
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### Notifications Table
```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    type VARCHAR(20) CHECK (type IN ('email', 'in_app')),
    subject VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);
```

## Security Architecture

### Authentication
- JWT tokens with 7-day expiry
- bcrypt password hashing (12 rounds)
- Token verification at API Gateway

### Network Security
- VPC with public/private subnets
- ALB in public subnet
- Services in private subnet
- Security groups restrict traffic

### Container Security
- Non-root container execution
- Multi-stage Docker builds
- Trivy vulnerability scanning
- Regular base image updates

## Scaling Strategy

### Horizontal Scaling
- ECS Auto Scaling based on CPU (target: 70%)
- Min: 1, Max: 3 tasks per service
- Scale-out cooldown: 60s
- Scale-in cooldown: 300s

### Database Scaling
- RDS read replicas (production)
- ElastiCache for read-heavy workloads
- Connection pooling (max 20 connections)

## Monitoring & Observability

### Health Checks
- `/health` - Service health status
- `/ready` - Database connectivity check
- ECS health checks every 30s

### Logging
- Structured JSON logs (Winston)
- CloudWatch log groups per service
- 30-day retention

### Metrics
- CloudWatch Container Insights
- Custom metrics for business logic
- X-Ray distributed tracing

## Disaster Recovery

### Backup Strategy
- RDS automated backups (7-day retention)
- ElastiCache daily snapshots
- ECR image retention (30 images)

### Recovery Procedures
- Automated rollback on failed deployments
- Manual rollback via GitHub Actions
- Database point-in-time recovery
