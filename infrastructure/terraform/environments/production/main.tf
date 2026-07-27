# =============================================================================
# Production Environment
# =============================================================================

terraform {
  required_version = ">= 1.6.0"

  backend "s3" {
    bucket         = "cloudforge-terraform-state"
    key            = "production/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "terraform-locks"
    encrypt        = true
  }
}

module "production" {
  source = "../"

  aws_region     = "us-east-1"
  aws_account_id = var.aws_account_id
  project_name   = "cloudforge"
  environment    = "production"

  db_password = var.db_password
  jwt_secret  = var.jwt_secret

  vpc_cidr = "10.1.0.0/16"
}

variable "aws_account_id" {
  type = string
}

variable "db_password" {
  type      = string
  sensitive = true
}

variable "jwt_secret" {
  type      = string
  sensitive = true
}

output "production_alb_dns" {
  value = module.production.alb_dns_name
}
