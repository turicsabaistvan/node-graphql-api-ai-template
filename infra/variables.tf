variable "hcloud_token" {
  description = "Hetzner Cloud API token."
  type        = string
  sensitive   = true
}

variable "cloudflare_api_token" {
  description = "Cloudflare API token with Zone:DNS:Edit permission."
  type        = string
  sensitive   = true
}

variable "cloudflare_zone_id" {
  description = "Cloudflare zone id that contains the DNS record."
  type        = string
}

variable "ssh_public_key" {
  description = "SSH public key added to the server for root login."
  type        = string

  validation {
    condition     = can(regex("^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp256) ", var.ssh_public_key))
    error_message = "ssh_public_key must be an OpenSSH public key (ssh-ed25519, ssh-rsa, ecdsa-sha2-nistp256)."
  }
}

variable "ghcr_user" {
  description = "Username used to log in to ghcr.io (defaults to the repository owner)."
  type        = string
  default     = ""
}

variable "ghcr_token" {
  description = "Token used to pull the image from ghcr.io. Leave empty for public packages."
  type        = string
  default     = ""
  sensitive   = true
}

variable "image_url" {
  description = "Container image to run, e.g. ghcr.io/owner/repo:latest."
  type        = string
}

variable "domain_name" {
  description = "Full hostname served by Caddy, e.g. node-graphql-api.turicsaba.hu."
  type        = string
}

variable "dns_record_name" {
  description = "Cloudflare DNS record name (relative label or '@' for the zone apex)."
  type        = string
}

variable "server_name" {
  description = "Hetzner server name."
  type        = string
  default     = "node-graphql-api-hetzner"
}

variable "server_type" {
  description = "Hetzner server type."
  type        = string
  default     = "cx23"
}

variable "location" {
  description = "Hetzner location."
  type        = string
  default     = "fsn1"
}

variable "force_redeploy_nonce" {
  description = "Change this value to replace the server and run cloud-init again."
  type        = string
  default     = ""
}

variable "ssh_private_key_path" {
  description = "Path to the SSH private key used for the deploy provisioner. Leave empty to skip Terraform-driven deployment."
  type        = string
  default     = ""
}
