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
# collect-licenses.sh <kind> <source> <file>: writes the third-party packages of
# an application, with their licenses and license texts, as JSON.
#
#   npm     a folder with a package-lock.json: the packages without the
#           development ones, installed without running their scripts. An
#           application that is installed with --legacy-peer-deps needs
#           npm_config_legacy_peer_deps=true here too
#   python  a local image: the Python packages installed in it
#   gradle  a build context whose Dockerfile has a stage "build" with Gradle:
#           the jars of the runtime classpath, before they become one jar,
#           and their descriptions (POM)
#
# syft names the packages and the licenses. It needs no key and no account. For
# jars it also asks Maven Central for the description of the public package.
set -euo pipefail

usage="usage: $0 npm|python|gradle <source> <file>"
kind="${1:?${usage}}"
source="${2:?${usage}}"
file="${3:?${usage}}"
here="$(cd "$(dirname "$0")" && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "${tmp:?}"' EXIT
root="${tmp}/root"
mkdir "${root}"

case "${kind}" in
    npm)
        cataloger=javascript-package-cataloger
        cp "${source}/package.json" "${source}/package-lock.json" "${root}/"
        (cd "${root}" && npm ci --omit=dev --ignore-scripts --no-audit --no-fund --loglevel=error)
        ;;
    python)
        cataloger=python-installed-package-cataloger
        container="$(docker create "${source}")"
        docker export "${container}" > "${tmp}/image.tar"
        docker rm "${container}" > /dev/null
        # Only what describes the packages, not their code
        tar -tf "${tmp}/image.tar" |
            grep -E '\.(dist|egg)-info/|/(site|dist)-packages/.*(LICEN[CS]E|COPYING|NOTICE)' |
            grep -v '/$' > "${tmp}/names" || { echo "error: no Python package in ${source}" >&2; exit 1; }
        tar -xf "${tmp}/image.tar" -C "${root}" --no-same-owner --no-same-permissions --verbatim-files-from -T "${tmp}/names"
        rm "${tmp}/image.tar"
        ;;
    gradle)
        cataloger=java-archive-cataloger
        export SYFT_JAVA_USE_NETWORK=true
        image="$(docker build -q --target build "${source}")"
        docker run --rm -u root -v "${here}/runtime-jars.gradle:/runtime-jars.gradle:ro" -v "${root}:/runtime-jars" "${image}" \
            sh -c "gradle --no-daemon -q -I /runtime-jars.gradle runtimeJars; status=\$?; chown -R $(id -u):$(id -g) /runtime-jars; exit \$status"
        ;;
    *)
        echo "${usage}" >&2
        exit 2
        ;;
esac

bash "${here}/syft.sh" scan "dir:${root}" -q --override-default-catalogers "${cataloger}" -o "json=${tmp}/syft.json"
python3 "${here}/third_party_licenses.py" collect --kind "${kind}" --syft "${tmp}/syft.json" --root "${root}" --output "${file}"
