# syntax=docker/dockerfile:1
# =============================================================================
# main-landing (Next.js 14) — production image.
# Build context is the REPO ROOT (the whole yarn workspace), because the build
# installs workspace deps and Next traces files from the workspace root.
#   docker build -f apps/main-landing/Dockerfile -t <img> .
# =============================================================================

# ---- builder -------------------------------------------------------------
FROM node:20-alpine AS builder
# libc6-compat: Next/SWC native binaries; build tools: some workspace deps
# compile native addons during `yarn install`.
RUN apk add --no-cache libc6-compat python3 make g++
RUN corepack enable
WORKDIR /app

# NEXT_PUBLIC_* are inlined into the client bundle at build time, so they must
# be present now (not at runtime). Defaults target prod; the CI passes them as
# --build-arg from repo Actions variables.
ARG NEXT_PUBLIC_BASE_URL=https://edumon.uz
ARG NEXT_PUBLIC_SOCKET_URL=https://edumon.uz
ARG NEXT_PUBLIC_ENVIRONMENT=production
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_SOCKET_URL=$NEXT_PUBLIC_SOCKET_URL \
    NEXT_PUBLIC_ENVIRONMENT=$NEXT_PUBLIC_ENVIRONMENT \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production

COPY . .
# node-modules linker (.yarnrc.yml); enableImmutableInstalls=false in repo.
RUN yarn install --inline-builds
# Build Next directly (NOT `nx build`): the nx build target chains
# `^build` and compiles buildable libs like shared-ui via tsc, which currently
# has type errors unrelated to the landing. Next transpiles the workspace libs
# from source and (typescript.ignoreBuildErrors) tolerates type errors, so the
# landing builds cleanly on its own.
WORKDIR /app/apps/main-landing
RUN npx next build
WORKDIR /app

# ---- runner --------------------------------------------------------------
FROM node:20-alpine AS runner
RUN apk add --no-cache libc6-compat
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1

# Run as the unprivileged node user that ships with the image.
USER node

# Next standalone output (outputFileTracingRoot = workspace root):
#   apps/main-landing/.next/standalone/        -> traced node_modules + package.json
#   apps/main-landing/.next/standalone/apps/main-landing/server.js   -> entry
# static/ and public/ are NOT bundled into standalone — copy them into the
# nested app path the server expects.
COPY --from=builder --chown=node:node /app/apps/main-landing/.next/standalone ./
COPY --from=builder --chown=node:node /app/apps/main-landing/.next/static ./apps/main-landing/.next/static
COPY --from=builder --chown=node:node /app/apps/main-landing/public ./apps/main-landing/public

EXPOSE 3000
CMD ["node", "apps/main-landing/server.js"]
