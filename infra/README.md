# Infrastructure (Hetzner Cloud + Cloudflare)

Terraform root module that provisions:

- an Ubuntu 24.04 Hetzner server running the GraphQL API container and Caddy,
- a stable Hetzner primary IPv4 address (survives server replacement),
- a Hetzner firewall allowing inbound SSH/HTTP/HTTPS,
- an SSH key created from `ssh_public_key`,
- a Cloudflare `A` record pointing the domain at the primary IP.

Caddy obtains a Let's Encrypt certificate for `domain_name` and reverse-proxies to the
API container on port 4000. The Cloudflare record is DNS-only (`proxied = false`) because
HTTP-01 validation must reach the origin directly.

## Applying from GitHub Actions

Use the `04 - Hetzner Server Provision` workflow. Required repository secrets:

| Secret | Purpose |
| --- | --- |
| `HCLOUD_TOKEN` | Hetzner Cloud API token (read/write) |
| `CLOUDFLARE_API_TOKEN` | Cloudflare token with `Zone:DNS:Edit` on the zone |
| `CLOUDFLARE_ZONE_ID` | Zone id that contains the record |
| `SSH_PRIVATE_KEY` | Private key used to derive the public key; it never reaches Terraform |
| `GHCR_TOKEN` (optional) | PAT with `read:packages`; falls back to `GITHUB_TOKEN` with a warning |
| `GHCR_USER` (optional) | Username for `docker login`; defaults to the repository owner |

State is restored from the `tfstate-<server_name>` artifact of the latest successful run
of workflow 04. If no artifact exists (or it expired after 90 days), the workflow imports
existing resources by name. Because Hetzner does not return `user_data` after creation,
an import cannot restore it, so the next plan may replace the server. For long-lived
installations, use a remote backend (Terraform Cloud or S3-compatible object storage)
instead of the artifact.

The GHCR package is private by default. Either add a `GHCR_TOKEN` PAT with
`read:packages`, or make the package public under the repository's package settings.

## Important behavior

Terraform deploys the application on **every apply**. The `terraform_data.deploy`
resource uses a changing `timestamp()` trigger, so each `terraform apply` opens an SSH
connection to the server and:

1. installs `docker.io` + `docker-compose-v2` if Docker is missing,
2. writes `/opt/app/docker-compose.yml` and `/opt/app/Caddyfile`,
3. logs in to GHCR (when a token is configured),
4. runs `docker compose pull` and `docker compose up -d --remove-orphans`.

That makes pushing a new `:latest` image and re-running workflow 04 enough to update
production. The deploy provisioner is skipped when `ssh_private_key_path` is empty (for
example a local apply without SSH access); the server then only has what cloud-init did
on first boot. Because the provisioner is triggered by `timestamp()`, `terraform plan`
always reports a replacement of `terraform_data.deploy` — that is expected.

Hetzner allows the same public key only once per project, so the workflow matches the
public key derived from `SSH_PRIVATE_KEY` against the existing project keys by key
material (not by name) and imports a match. A key that already exists under another name
is reused; the first apply then renames it to `<server_name>-key`. Because the key is a
managed resource, `terraform destroy` deletes it — if the same key is used by other
servers, remove it from the state (`terraform state rm hcloud_ssh_key.app`) before
destroying.

`hcloud_server.user_data` is ForceNew. Changing `image_url`, `domain_name`, or the GHCR
token replaces the server and runs cloud-init again; the stable primary IP keeps DNS and
TLS working across the replacement. The API is stateless (in-memory seed data), so a
replacement only loses data written since the previous start. `force_redeploy` forces
such a replacement even when nothing else changed.

## Applying locally

```bash
cd infra
terraform init
cp terraform.tfvars.example terraform.tfvars   # fill in real values
terraform plan
terraform apply
terraform destroy
```

`terraform.tfvars`, `*.tfstate`, and `.terraform/` are gitignored. Commit
`.terraform.lock.hcl` to pin provider versions.
