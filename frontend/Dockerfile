#
# Copyright (c) 2026 IndustryFusion Foundation
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#   http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.
#

# Security baseline (ifx-docs 14.1, step 4): pinned Node 22 base, reproducible
# `npm ci`, multi-stage build without dev dependencies, runs as the non-root `node` user.

# ---- build stage ----
FROM node:22.23.5-alpine3.24 AS build

WORKDIR /usr/src/app

# Install exactly what package-lock.json lists
COPY package*.json ./
RUN npm ci --no-audit --no-fund

# Copy the rest of the application source code
COPY . .

# Set dev as the default environment
ARG ENV=dev

# Conditionally copy the correct environment file based on ENV
RUN if [ "$ENV" = "dev" ]; then \
    cp .env.development .env.local; \
  else \
    cp .env.production .env.local; \
  fi

# Build, then drop dev dependencies for the runtime image
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

# ---- runtime stage ----
FROM node:22.23.5-alpine3.24

# The runtime needs only `node`: drop npm, npx, corepack and yarn, which the app never uses
# once built (ifx-docs 14.1, section 5.5), together with their own vulnerability findings.
# `apk upgrade` takes the Alpine security fixes published after the base image was built.
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn-* \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg

WORKDIR /usr/src/app

COPY --from=build --chown=node:node /usr/src/app ./

# Expose the port your app runs on
EXPOSE 3001

# Non-root: the image's built-in `node` user (uid/gid 1000), numeric so runAsNonRoot can verify it
# WORKDIR creates /usr/src/app as root and COPY --chown only changes the copied files,
# so give the runtime user the directory itself, in case Next.js creates new files
# here at runtime (its cache under .next/ is already owned by node).
RUN chown node:node /usr/src/app
USER 1000:1000

# Start the application: same as `npm run start` (next start -p 3001), without npm
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3001"]
