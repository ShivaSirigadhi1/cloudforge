# =============================================================================
# SSM Parameter Store Module
# =============================================================================

variable "name_prefix" {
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

resource "aws_ssm_parameter" "db_password" {
  name        = "/${var.name_prefix}/database/password"
  description = "Database password"
  type        = "SecureString"
  value       = var.db_password

  tags = { Name = "${var.name_prefix}-db-password" }
}

resource "aws_ssm_parameter" "jwt_secret" {
  name        = "/${var.name_prefix}/auth/jwt-secret"
  description = "JWT secret key"
  type        = "SecureString"
  value       = var.jwt_secret

  tags = { Name = "${var.name_prefix}-jwt-secret" }
}

output "db_password_arn" {
  value = aws_ssm_parameter.db_password.arn
}

output "jwt_secret_arn" {
  value = aws_ssm_parameter.jwt_secret.arn
}
