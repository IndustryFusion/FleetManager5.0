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
# sbom.sh <what syft scans> <file>: writes a software bill of materials (SPDX as
# JSON) with a pinned syft, and fails when it names no package. Examples of what
# syft scans: dir:. , docker:<local image>, registry:<image:tag>.
set -euo pipefail

SYFT_VERSION=1.58.0
SYFT_SHA256=8bf6b1b9f1cd0b9eaca595f8f4b45f5d2815850a5b0f78d31fac0023772d24e8
source="${1:?usage: $0 <what syft scans> <file>}"
file="${2:?usage: $0 <what syft scans> <file>}"
tools="${RUNNER_TEMP:-$(mktemp -d)}"

if [ ! -x "${tools}/syft" ]; then
    sh "$(dirname "$0")/fetch-verified.sh" \
        "https://github.com/anchore/syft/releases/download/v${SYFT_VERSION}/syft_${SYFT_VERSION}_linux_amd64.tar.gz" \
        "${SYFT_SHA256}" "${tools}/syft.tar.gz"
    tar -xzf "${tools}/syft.tar.gz" -C "${tools}" syft
fi
"${tools}/syft" scan "${source}" -q -o "spdx-json=${file}"
echo "$(jq -e '.packages | length | select(. > 1)' "${file}") packages"
