output "server_ip" {
  description = "Public IPv4 of the application server."
  value       = hcloud_primary_ip.app.ip_address
}

output "domain" {
  description = "HTTPS domain served by the instance."
  value       = var.domain_name
}

output "graphql_url" {
  description = "GraphQL endpoint URL."
  value       = "https://${var.domain_name}/graphql"
}
