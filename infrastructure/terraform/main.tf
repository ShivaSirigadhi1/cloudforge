# =============================================================================
# CloudForge - Terraform Main Configuration
# =============================================================================

terraform {
  required_version = ">= 1.6.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  backend "s3" {
    bucket         = "cloudforge-terraform-state"
    key            = "infrastructure/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "terraform-locks"
    encrypt        = true
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}

locals {
  name_prefix = "${var.project_name}-${var.environment}"
}

# =============================================================================
# Data Sources
# =============================================================================

data "aws_availability_zones" "available" {
  state = "available"
}

# =============================================================================
# Module Imports
# =============================================================================

module "vpc" {
  source = "./modules/vpc"

  name_prefix        = local.name_prefix
  vpc_cidr           = var.vpc_cidr
  availability_zones = slice(data.aws_availability_zones.available.names, 0, 2)
}

module "ecr" {
  source = "./modules/ecr"

  name_prefix = local.name_prefix
  services    = ["api-gateway", "auth-service", "user-service", "notification-service"]
}

module "rds" {
  source = "./modules/rds"

  name_prefix        = local.name_prefix
  vpc_id             = module.vpc.vpc_id
  subnet_ids         = module.vpc.private_subnet_ids
  security_group_ids = [module.vpc.rds_security_group_id]
  db_name            = var.db_name
  db_username        = var.db_username
  instance_class     = var.environment == "production" ? "db.t3.medium" : "db.t3.micro"
  multi_az           = var.environment == "production"
}

module "elasticache" {
  source = "./modules/elasticache"

  name_prefix        = local.name_prefix
  vpc_id             = module.vpc.vpc_id
  subnet_ids         = module.vpc.private_subnet_ids
  security_group_ids = [module.vpc.redis_security_group_id]
  node_type          = var.environment == "production" ? "cache.t3.medium" : "cache.t3.micro"
}

module "ecs" {
  source = "./modules/ecs"

  name_prefix        = local.name_prefix
  vpc_id             = module.vpc.vpc_id
  subnet_ids         = module.vpc.private_subnet_ids
  public_subnet_ids  = module.vpc.public_subnet_ids
  security_group_ids = [module.vpc.ecs_security_group_id]
  alb_security_group_id = module.vpc.alb_security_group_id

  aws_account_id = var.aws_account_id
  aws_region     = var.aws_region

  services = {
    api-gateway = {
      port        = 3000
      cpu         = 256
      memory      = 512
      desired_count = var.environment == "production" ? 2 : 1
      health_path = "/health"
    }
    auth-service = {
      port        = 3001
      cpu         = 256
      memory      = 512
      desired_count = var.environment == "production" ? 2 : 1
      health_path = "/health"
    }
    user-service = {
      port        = 3002
      cpu         = 256
      memory      = 512
      desired_count = var.environment == "production" ? 2 : 1
      health_path = "/health"
    }
    notification-service = {
      port        = 3003
      cpu         = 256
      memory      = 512
      desired_count = var.environment == "production" ? 2 : 1
      health_path = "/health"
    }
  }

  environment_variables = {
    NODE_ENV          = var.environment
    POSTGRES_HOST     = module.rds.endpoint
    POSTGRES_PORT     = "5432"
    POSTGRES_DB       = var.db_name
    REDIS_HOST        = module.elasticache.endpoint
    REDIS_PORT        = "6379"
    JWT_SECRET        = var.jwt_secret
  }
}

module "ssm" {
  source = "./modules/ssm"

  name_prefix     = local.name_prefix
  db_password     = var.db_password
  jwt_secret      = var.jwt_secret
}
