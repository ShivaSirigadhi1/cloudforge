# =============================================================================
# Staging Environment
# =============================================================================

terraform {
  required_version = ">= 1.6.0"

  backend "s3" {
    bucket         = "cloudforge-terraform-state"
    key            = "staging/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "terraform-locks"
    encrypt        = true
  }
}

module "staging" {
  source = "../"

  aws_region     = "us-east-1"
  aws_account_id = var.aws_account_id
  project_name   = "cloudforge"
  environment    = "staging"

  db_password = var.db_password
  jwt_secret  = var.jwt_secret

  vpc_cidr = "10.0.0.0/16"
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

output "staging_alb_dns" {
  value = module.staging.alb_dns_name
}
