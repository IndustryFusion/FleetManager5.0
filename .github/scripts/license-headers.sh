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
# license-headers.sh [<directory>]: fails and names every source file, Dockerfile
# and YAML file tracked by git that has no license header in its first 4000
# characters. An empty file needs none. Which header it is, and who holds the
# copyright, is not checked: files of others keep theirs.
# .github/license-headers-ignore lists the exceptions, one git pattern per line.
# From IndustryFusion/DigitalTwin, there for fewer kinds of files.
set -euo pipefail

cd "${1:-$(dirname "$0")/../..}"
ignore=()
if [ -f .github/license-headers-ignore ]; then
    while IFS= read -r line || [ -n "${line}" ]; do
        case "${line}" in ''|'#'*) ;; *) ignore+=(":!${line}") ;; esac
    done < .github/license-headers-ignore
fi
missing=0
while IFS= read -r -d '' file; do
    if [ -L "${file}" ] || ! grep -q '[^[:space:]]' "${file}"; then continue; fi
    if ! head -c 4000 "${file}" | grep -qE 'Licensed under the Apache License, Version 2\.0|SPDX-License-Identifier: |Redistribution and use in source and binary forms'; then
        echo "no license header: ${file}"
        missing=$((missing + 1))
    fi
done < <(git ls-files -z -- '*.py' '*.js' '*.mjs' '*.cjs' '*.jsx' '*.ts' '*.tsx' '*.java' '*.kts' \
    '*.sh' '*.bash' '*.bats' '*.css' '*.scss' '*.sql' '*.html' '*.yaml' '*.yml' '*.tpl' '*.gotmpl' \
    '*Dockerfile' '*Dockerfile.*' '*Makefile' ':!*pnpm-lock.yaml' ${ignore[@]+"${ignore[@]}"})
if [ "${missing}" -gt 0 ]; then
    echo "${missing} files without a license header; copy it from a file of the same type" >&2
    exit 1
fi
echo "every source file has a license header"
