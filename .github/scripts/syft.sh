#!/usr/bin/env bash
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
# syft.sh <arguments of syft>: runs a pinned syft, which it downloads once.
set -euo pipefail

SYFT_VERSION=1.58.0
SYFT_SHA256=8bf6b1b9f1cd0b9eaca595f8f4b45f5d2815850a5b0f78d31fac0023772d24e8
tools="${RUNNER_TEMP:-${TMPDIR:-/tmp}/syft-$(id -u)}/syft-${SYFT_VERSION}"

if [ ! -x "${tools}/syft" ]; then
    mkdir -p "${tools}"
    sh "$(dirname "$0")/fetch-verified.sh" \
        "https://github.com/anchore/syft/releases/download/v${SYFT_VERSION}/syft_${SYFT_VERSION}_linux_amd64.tar.gz" \
        "${SYFT_SHA256}" "${tools}/syft.tar.gz" >&2
    tar -xzf "${tools}/syft.tar.gz" -C "${tools}" syft
fi
export SYFT_CHECK_FOR_APP_UPDATE=false
exec "${tools}/syft" "$@"
