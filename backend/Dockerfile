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

WORKDIR /app

# Install exactly what package-lock.json lists
COPY package*.json ./
RUN npm ci --no-audit --no-fund

# Copy the entire application and build it
COPY . .
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

RUN chmod +x fetch_env_from_vault.sh

# ---- runtime stage ----
FROM node:22.23.5-alpine3.24

# The runtime needs only `node`: drop npm, npx, corepack and yarn, which the app never uses
# once built (ifx-docs 14.1, section 5.5), together with their own vulnerability findings.
# `apk upgrade` takes the Alpine security fixes published after the base image was built.
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn-* \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg

# Install curl, jq (used by fetch_env_from_vault.sh) and tini (see ENTRYPOINT)
RUN apk add --no-cache curl jq tini

WORKDIR /app

COPY --from=build --chown=node:node /app ./

# Expose the port that the application will run on
EXPOSE 4001

ARG ENV=dev

ENV ENV=$ENV

# Non-root: the image's built-in `node` user (uid/gid 1000), numeric so runAsNonRoot can verify it
# WORKDIR creates /app as root and COPY --chown only changes the copied files,
# so give the runtime user the directory itself: the app creates .env here at
# start-up (fetch_env_from_vault.sh).
RUN chown node:node /app
USER 1000:1000

# tini runs as PID 1 and passes SIGTERM on to node, which as PID 1 itself would ignore it
# (npm used to do this), so the pod stops at once instead of after the grace period.
ENTRYPOINT ["/sbin/tini", "--"]

# Same as `npm run start:prod` (node dist/main), without npm
CMD ["sh", "-c", "if [ \"$ENV\" = \"prod\" ]; then exec node dist/main; else sh fetch_env_from_vault.sh && exec node dist/main; fi"]
