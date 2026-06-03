# AGENTS.md

Guidance for AI agents working in this repository.

## Repository status

This repository is a **placeholder**: it currently contains only `README.md` (title: *studentjourney*). There is no application source, dependency manifests (`package.json`, `requirements.txt`, etc.), Docker/Compose config, CI workflows, or documented runbooks.

Until application code is added, agents cannot run product-specific lint, tests, builds, or dev servers from this repo.

## Cursor Cloud specific instructions

### Update script behavior

The VM startup update script is intentionally minimal (`true`) because there are no dependencies to install. After application code lands, extend the update script with the appropriate install command (for example `npm ci`, `pnpm install`, or `pip install -r requirements.txt`).

### VM tooling (pre-installed)

Cloud Agent VMs already provide tooling useful for future development:

| Tool | Notes |
|------|--------|
| Git | 2.43+; remote `origin` → `abhi9252062561-dev/studentjourney` |
| Node.js | v22 via nvm (`/home/ubuntu/.nvm/...`) |
| npm / pnpm / yarn | Available on PATH via nvm |
| Python | 3.12 (`python3`) |

Docker is not assumed to be required until the repo adds container-based workflows.

### Services

No services are defined. When the project adds a stack, document here:

- Which processes must run for end-to-end work (API, web UI, database, etc.)
- Non-obvious startup order, env vars, and ports
- How to lint, test, and run in **development** mode (not production build-only commands)

### Git workflow

- Default branch: `main`
- Feature branches for agent work: `cursor/<descriptive-name>-1347`

### What to do when code is added

1. Read the project README and any `CONTRIBUTING.md` for setup steps.
2. Update the VM `update_script` via `SetupVmEnvironment` with the real dependency install command(s).
3. Replace this section with concrete commands for lint, test, and dev-server startup.
