#!/usr/bin/env bats
#
# Copyright (c) 2026 IndustryFusion Foundation
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#    http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.
#
# The scan of the third-party licenses: which packages it finds and with which
# texts, which licenses it refuses, what the file keeps, and when two files say
# the same. syft's answers are written by hand here; the license scan itself
# runs in every pull request that changes it.

# shellcheck disable=SC2016,SC2030,SC2031  # literal text; bats runs each test in a subshell
bats_require_minimum_version 1.5.0

ROOT="${BATS_TEST_DIRNAME}/../../.."
TOOL="${ROOT}/.github/scripts/third_party_licenses.py"
FILE="${ROOT}/THIRD-PARTY-LICENSES.md"

setup() {
    cd "${BATS_TEST_TMPDIR}" || return 1
    printf 'old\n<!-- MANUAL BEGIN: maintained by hand, kept by the generator -->\nby hand: & \\1 $x\n<!-- MANUAL END -->\nold\n' > current.md
    packages "pkg-a|1.0|MIT|MIT text" "@org/pkg-b|2.0|ISC|ISC text" > packages.json
}

# packages "<name>|<version>|<license>|<text>"...: what collect writes
packages() {
    python3 -c 'import json, sys
print(json.dumps([dict(type="npm", name=n, version=v, url="https://example.org/", licenses=[l] if l else [], texts=[t] if t else [])
                  for n, v, l, t in (a.split("|") for a in sys.argv[1:])]))' "$@"
}

# syft "<name>|<version>|<license>|<path>"...: what syft writes
syft() {
    python3 -c 'import json, sys
print(json.dumps({"artifacts": [dict(name=n, version=v, licenses=[{"value": x} for x in l.split(";") if x],
                                     locations=[{"path": p}], metadata={})
                                for n, v, l, p in (a.split("|") for a in sys.argv[1:])]}))' "$@"
}

collect() { python3 "${TOOL}" collect --kind "$1" --syft syft.json --root root --output out.json; }
build() {
    python3 "${TOOL}" build --current "${2:-current.md}" --name "Some Project" \
        --url https://example.org/project --output "${3:-new.md}" "$1"
}
# judged <license>: 1 when it is refused, 0 when not
judged() {
    packages "pkg|1|$1|" > judged.json
    python3 "${TOOL}" check judged.json > /dev/null && echo 0 || echo "$?"
}

# ---- collect

@test "npm: the installed packages with their texts, not the folders inside them or the application" {
    mkdir -p root/node_modules/@org/b/node_modules/c root/node_modules/a/sub root/node_modules/a/dist
    echo 'text a' > root/node_modules/a/LICENSE
    echo 'text bundled' > root/node_modules/a/dist/x.LICENSE.txt
    echo 'code' > root/node_modules/a/license.js
    echo 'text b' > root/node_modules/@org/b/LICENCE.md
    echo 'text c' > root/node_modules/@org/b/node_modules/c/COPYING
    syft "a|1|MIT|/node_modules/a/package.json" "a/sub|1||/node_modules/a/sub/package.json" \
        "@org/b|2|ISC|/node_modules/@org/b/package.json" "c|3|MIT|/node_modules/@org/b/node_modules/c/package.json" \
        "app|0||/package.json" > syft.json
    collect npm
    [ "$(jq -c '[.[]|[.name,.texts]]' out.json)" = '[["@org/b",["text b"]],["a",["text a","text bundled"]],["c",["text c"]]]' ]
}

@test "npm: without a license file, the README's license section counts, when it has a notice" {
    mkdir -p root/node_modules/{a,b,c}
    printf '# a\n\nCopyright of the logo: X\n\n## License\n\nCopyright (c) A\n\n### MIT\n\nPermission\n\n## Links\nmore\n' > root/node_modules/a/README.md
    printf '# b\n## License\nMIT\n' > root/node_modules/b/readme.md
    printf '# c\n## License\nCopyright (c) C\n' > root/node_modules/c/README.md
    echo 'the file' > root/node_modules/c/LICENSE
    syft "a|1|MIT|/node_modules/a/package.json" "b|1|MIT|/node_modules/b/package.json" "c|1|MIT|/node_modules/c/package.json" > syft.json
    collect npm
    [ "$(jq -c '[.[].texts]' out.json)" = '[["## License\n\nCopyright (c) A\n\n### MIT\n\nPermission"],[],["the file"]]' ]
}

@test "a package without a text is marked, with a link to the general text of its license" {
    packages "bare|1|MIT OR Apache-2.0|" "words|1|Some License|" > bare.json
    build bare.json
    grep -qF '| none in the package; general text: [MIT](https://spdx.org/licenses/MIT.html), [Apache-2.0](https://spdx.org/licenses/Apache-2.0.html) |' new.md
    grep -qF '| Some License | none in the package |' new.md
}

@test "a link that leads out of the folder is not read" {
    mkdir -p root/node_modules/a
    echo secret > outside
    ln -s "${PWD}/outside" root/node_modules/a/LICENSE
    syft "a|1|MIT|/node_modules/a/package.json" > syft.json
    collect npm
    [ "$(jq -c '.[0].texts' out.json)" = '[]' ]
}

@test "python: texts from the package's folder and its list of files; the application itself is left out" {
    mkdir -p root/sp/a-1.dist-info/licenses root/sp/a/vendored root/sp/app-1.dist-info root/src/app.egg-info
    echo 'text a' > root/sp/a-1.dist-info/licenses/AUTHORS
    echo 'text vendored' > root/sp/a/vendored/LICENSE
    printf 'a/vendored/LICENSE,sha256=x,1\na/code.py,,\n../../outside/LICENSE,,\n' > root/sp/a-1.dist-info/RECORD
    printf 'Name: a\nClassifier: License :: OSI Approved\nClassifier: License :: OSI Approved :: MIT License\n\nbody\n' > root/sp/a-1.dist-info/METADATA
    echo '{"url": "file:///srv", "dir_info": {}}' > root/sp/app-1.dist-info/direct_url.json
    syft "a|1|sha256:0123|/sp/a-1.dist-info/METADATA" "app|1||/sp/app-1.dist-info/METADATA" "app|1||/src/app.egg-info/PKG-INFO" > syft.json
    collect python
    [ "$(jq -c '[.[]|[.name,.licenses,.texts]]' out.json)" = '[["a",["MIT License"],["text a","text vendored"]]]' ]
}

@test "java: the name comes from the folder, several licenses are a choice, the description helps out" {
    mkdir -p root/org.a root/org.b
    python3 -c 'import zipfile
for p in ("root/org.a/lib-x-1.2.jar", "root/org.b/other-3.jar"):
    z = zipfile.ZipFile(p, "w"); z.writestr("META-INF/LICENSE", "text " + p[9]); z.writestr("a/License.class", "no"); z.close()'
    echo '<project xmlns="http://maven.apache.org/POM/4.0.0"><licenses><license><name>The Apache License</name></license></licenses></project>' > root/org.b/other-3.pom
    syft "x|9|EPL-2.0;GPL-2.0-only|/org.a/lib-x-1.2.jar" "other|3||/org.b/other-3.jar" > syft.json
    collect gradle
    [ "$(jq -c '[.[]|[.name,.version,.licenses,.texts]]' out.json)" = \
        '[["org.a:lib-x","1.2",["EPL-2.0 OR GPL-2.0-only"],["text a"]],["org.b:other","3",["The Apache License"],["text b"]]]' ]
}

@test "a folder without a package is an error, not an empty list" {
    mkdir root
    echo '{"artifacts": []}' > syft.json
    run -2 collect npm
    [[ "${output}" == *"no npm package found"* ]]
    [ ! -e out.json ]
}

# ---- check

@test "the GPL and the AGPL are refused, as an expression and in words" {
    for license in GPL-3.0-only GPL-2.0-or-later AGPL-3.0 'MIT AND GPL-3.0-only' 'GPL-2.0 OR AGPL-3.0' \
        '(MIT OR ISC) AND GPL-3.0' GPLv3 'GNU General Public License v3 (GPLv3)' 'GNU Affero General Public License v3' \
        'GPL (>= 2)'; do
        echo "${license}"
        [ "$(judged "${license}")" = 1 ]
    done
}

@test "a choice, a linking exception, the LGPL and other licenses are not refused" {
    for license in MIT 'BSD-3-Clause OR GPL-2.0' '(BSD-3-Clause OR GPL-2.0)' 'EPL-2.0 OR GPL-2.0-only WITH Classpath-exception-2.0' \
        'GPL-2.0-only WITH Classpath-exception-2.0' LGPL-3.0-or-later LGPLv3 'GNU Lesser General Public License v3 or later' \
        'MIT AND (Apache-2.0 OR GPL-3.0)' 'The Apache License, Version 2.0'; do
        echo "${license}"
        [ "$(judged "${license}")" = 0 ]
    done
}

@test "a refused package is named; with a reason in the list of accepted ones it passes" {
    packages "bad|1.0|GPL-3.0-only|" "good|1.0|MIT|" > two.json
    run -1 python3 "${TOOL}" check --accepted accepted two.json
    [[ "${output}" == *"- bad 1.0 (npm): GPL-3.0-only"* ]]
    [[ "${output}" != *"good"* ]]
    printf '# looked at\nbad only a command line tool\n' > accepted
    run -0 python3 "${TOOL}" check --accepted accepted two.json
    echo bad > accepted
    run -2 python3 "${TOOL}" check --accepted accepted two.json
    [[ "${output}" == *"has no reason"* ]]
}

@test "a package without a known license is named and does not fail the scan" {
    packages "odd|1.0||" > odd.json
    run -0 python3 "${TOOL}" check odd.json
    [[ "${output}" == *"License not known (1):"*"- odd 1.0 (npm): unknown"* ]]
}

# ---- build and compare

@test "the file names the project and every package, and gives each text once" {
    packages "pkg-c|3|MIT|MIT   text" > more.json
    python3 "${TOOL}" build --current current.md --name "Some Project" --url https://example.org/project --output new.md packages.json more.json
    [ "$(head -1 new.md)" = "# Third-party licenses of Some Project" ]
    grep -qF '[Some Project](https://example.org/project)' new.md
    grep -qF '| [pkg-a](https://example.org/) | 1.0 | npm | MIT |' new.md
    grep -qF '| [@org/pkg-b](https://example.org/) | 2.0 | npm | ISC |' new.md
    [ "$(grep -cE '^MIT +text$' new.md)" -eq 1 ]
    grep -qxF 'Of pkg-a 1.0, pkg-c 3' new.md
}

@test "every link to a text leads to its heading" {
    build packages.json
    [ "$(grep -oE '#text-[0-9a-f]+' new.md | sort -u)" = "$(grep -E '^### Text ' new.md | sed 's/^### Text /#text-/' | sort -u)" ]
}

@test "a text can't end its block or add a heading or a link to the page" {
    packages $'evil|1|MIT|a\n~~~\n~~~~~\n# heading' > evil.json
    build evil.json
    grep -qxF '~~~~~~text' new.md
    [ "$(grep -cxF '~~~~~~' new.md)" -eq 1 ]
}

@test "the part maintained by hand survives, however often the file is generated" {
    build packages.json
    grep -qxF 'by hand: & \1 $x' new.md
    build packages.json new.md again.md
    cmp new.md again.md
}

@test "the same packages in another order give the same file" {
    build packages.json
    jq -c reverse packages.json > reverse.json
    build reverse.json current.md other.md
    run -0 python3 "${TOOL}" compare new.md other.md
    [ -z "${output}" ]
}

@test "added and removed packages and other licenses are named" {
    build packages.json
    packages "pkg-a|1.0|GPL-3.0-only|MIT text" "pkg-c|3.0|MIT|" > later.json
    build later.json current.md later.md
    run -1 python3 "${TOOL}" compare new.md later.md
    [[ "${output}" == *"- pkg-c 3.0 (npm): MIT"* ]]
    [[ "${output}" == *"Removed (1):"*"- @org/pkg-b 2.0 (npm): ISC"* ]]
    [[ "${output}" == *"- pkg-a 1.0 (npm): MIT -> GPL-3.0-only"* ]]
}

@test "a changed text alone is a difference too" {
    build packages.json
    sed 's/^MIT text/MIT text, changed/' new.md > other.md
    run -1 python3 "${TOOL}" compare new.md other.md
    [[ "${output}" == *"a text or a detail differs"* ]]
}

@test "no package, a broken file or a current file without the part by hand: nothing is written" {
    echo untouched > new.md
    echo '[]' > none.json
    run -2 build none.json
    head -c 40 packages.json > cut.json
    run -2 build cut.json
    echo 'no markers' > without.md
    run -2 build packages.json without.md
    [[ "${output}" == *"MANUAL markers"* ]]
    [ "$(cat new.md)" = untouched ]
}

@test "the committed file has the part by hand, and the license files are there" {
    build packages.json "${FILE}"
    for f in LICENSE NOTICE THIRD-PARTY-LICENSES.md; do [ -s "${ROOT}/${f}" ]; done
}
