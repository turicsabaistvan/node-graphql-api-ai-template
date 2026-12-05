locals {
  ssh_key_name    = "${var.server_name}-key"
  firewall_name   = "${var.server_name}-fw"
  primary_ip_name = "${var.server_name}-ip"

  # Base64 keeps the token safe from YAML/shell escaping in cloud-init.
  ghcr_token_b64 = base64encode(var.ghcr_token)

  compose_file = <<-EOT
    services:
      api:
        image: ${var.image_url}
        restart: unless-stopped
        environment:
          NODE_ENV: production
          PORT: "4000"
        expose:
          - "4000"
        healthcheck:
          test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:4000/graphql?query=%7B__typename%7D').then(r=>r.json()).then(j=>process.exit(j.data&&j.data.__typename?0:1)).catch(()=>process.exit(1))"]
          interval: 30s
          timeout: 5s
          retries: 3
          start_period: 10s
      caddy:
        image: caddy:2-alpine
        restart: unless-stopped
        ports:
          - "80:80"
          - "443:443"
          - "443:443/udp"
        volumes:
          - ./Caddyfile:/etc/caddy/Caddyfile:ro
          - caddy_data:/data
          - caddy_config:/config
        depends_on:
          api:
            condition: service_healthy
    volumes:
      caddy_data:
      caddy_config:
  EOT

  caddyfile = <<-EOT
    ${var.domain_name} {
      encode zstd gzip
      reverse_proxy api:4000
    }
  EOT
}

resource "hcloud_ssh_key" "app" {
  name       = local.ssh_key_name
  public_key = var.ssh_public_key
}

resource "hcloud_firewall" "app" {
  name = local.firewall_name

  rule {
    direction   = "in"
    protocol    = "tcp"
    port        = "22"
    source_ips  = ["0.0.0.0/0", "::/0"]
    description = "SSH"
  }

  rule {
    direction   = "in"
    protocol    = "tcp"
    port        = "80"
    source_ips  = ["0.0.0.0/0", "::/0"]
    description = "HTTP"
  }

  rule {
    direction   = "in"
    protocol    = "tcp"
    port        = "443"
    source_ips  = ["0.0.0.0/0", "::/0"]
    description = "HTTPS"
  }
}

# A stable public IPv4 keeps the DNS record (and Let's Encrypt validation)
# unchanged when a user_data change replaces the server.
resource "hcloud_primary_ip" "app" {
  name        = local.primary_ip_name
  type        = "ipv4"
  location    = var.location
  auto_delete = false
}

resource "hcloud_server" "app" {
  name         = var.server_name
  image        = "ubuntu-24.04"
  server_type  = var.server_type
  location     = var.location
  ssh_keys     = [hcloud_ssh_key.app.id]
  firewall_ids = [hcloud_firewall.app.id]

  public_net {
    ipv4 = hcloud_primary_ip.app.id
  }

  labels = {
    app        = "node-graphql-api"
    managed_by = "terraform"
  }

  # user_data is ForceNew in the Hetzner provider: changing the image, domain or
  # deploy nonce replaces the server and re-runs cloud-init.
  user_data = templatefile("${path.module}/cloud-init.yaml.tftpl", {
    image_url      = var.image_url
    domain_name    = var.domain_name
    expected_ip    = hcloud_primary_ip.app.ip_address
    ghcr_user      = var.ghcr_user
    ghcr_token_b64 = local.ghcr_token_b64
    redeploy_nonce = var.force_redeploy_nonce
    compose_file   = local.compose_file
    caddyfile      = local.caddyfile
  })
}

resource "cloudflare_dns_record" "app" {
  zone_id = var.cloudflare_zone_id
  name    = var.dns_record_name
  type    = "A"
  content = hcloud_primary_ip.app.ip_address
  ttl     = 60
  proxied = false
  comment = "Managed by Terraform for ${var.server_name}"
}
