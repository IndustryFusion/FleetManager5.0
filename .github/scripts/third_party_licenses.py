#!/usr/bin/env python3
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
"""Makes THIRD-PARTY-LICENSES.md, without a key or an account.

  collect  the packages that syft found below a folder, as JSON, with their
           licenses and the license files they bring along; an npm package without one may
           have the text in its README
  build    write THIRD-PARTY-LICENSES.md from such JSON files. The part between
           the MANUAL markers is maintained by hand and is carried over as it is
  compare  exit 0 when two files are the same, else 1; prints the packages that
           differ, as markdown
  check    exit 1 when a package may only be used under the GPL or the AGPL and
           is not in the list of accepted ones; names packages whose license is
           not known

Every error exits 2 and writes nothing. Python's standard library only.
"""
import argparse
import email.parser
import hashlib
import json
import os
import re
import sys
import zipfile
from xml.etree import ElementTree
from urllib.parse import quote

BEGIN = '<!-- MANUAL BEGIN: maintained by hand, kept by the generator -->'
END = '<!-- MANUAL END -->'
UNKNOWN = 'unknown'
ROW = re.compile(r'^\| \[([^\]]+)\]\([^)]*\) \| ([^|]*) \| (\w+) \| ([^|]*) \|', re.M)
# LICENSE, LICENSE.txt, LICENSE-MIT, COPYING.LESSER, NOTICE.md, jquery.LICENSE.txt, but no license.js
LICENSE_FILE = re.compile(r'^(.*[-_.])?(licen[cs]es?|copying|notices?|copyright)([-_.].*)?$', re.I)
CODE = re.compile(r'\.(js|cjs|mjs|jsx|ts|tsx|map|json|py|pyc|pyi|class|java|html?|css|svg|png|xml|so|sh|ya?ml)$', re.I)
LARGEST = 2_000_000
# An npm package lies directly in node_modules; a package.json deeper inside it is not one
NPM = re.compile(r'(?:^|/)node_modules/(?:@[^/]+/)?[^/]+$')
KINDS = {'npm': 'npm', 'python': 'python', 'gradle': 'java'}


class LicenseError(Exception):
    pass


# ---- collect

def decode(data):
    text = data.decode('utf-8', 'replace').replace('\r\n', '\n').replace('\r', '\n').lstrip('\ufeff')
    text = re.sub(r'[\x00-\x08\x0b-\x1f\x7f]', '', text)
    return '\n'.join(line.rstrip() for line in text.split('\n')).strip('\n')


def is_license_file(name):
    return bool(LICENSE_FILE.match(name)) and not CODE.search(name)


def read_below(root, path):
    """A file's text, None when it is no file of a sensible size below the root (a link can lead out)"""
    real = os.path.realpath(path)
    if not real.startswith(os.path.realpath(root) + os.sep) or not os.path.isfile(real) or os.path.getsize(real) > LARGEST:
        return None
    with open(real, 'rb') as file:
        return decode(file.read())


def license_files(folder):
    for base, folders, files in os.walk(folder):
        folders[:] = sorted(f for f in folders if f != 'node_modules')
        for name in sorted(files):
            # Python: dist-info/licenses/ holds license files of any name
            if is_license_file(name) or os.path.basename(base) == 'licenses' and not CODE.search(name):
                yield os.path.join(base, name)


def python_files(info):
    """The license files in the package's dist-info, and those among its other files"""
    yield from license_files(info)
    record = os.path.join(info, 'RECORD')
    if os.path.isfile(record):
        with open(record, encoding='utf-8', errors='replace') as file:
            for line in file:
                path = line.rsplit(',', 2)[0].strip('"')
                if is_license_file(os.path.basename(path)) and '.dist-info/' not in path:
                    yield os.path.join(os.path.dirname(info), path)


def python_licenses(info):
    """What the package says itself, for a license that syft doesn't recognize"""
    for name in ('METADATA', 'PKG-INFO'):
        path = os.path.join(info, name)
        if os.path.isfile(path):
            with open(path, encoding='utf-8', errors='replace') as file:
                classifiers = email.parser.HeaderParser().parse(file).get_all('Classifier', [])
            return [c.split(' :: ')[-1] for c in classifiers if c.startswith('License :: ') and c != 'License :: OSI Approved']
    return []


def readme_texts(root, folder):
    """The license section of a package's README, when it has a notice and not only the license's name"""
    for name in sorted(os.listdir(folder)):
        text = read_below(root, os.path.join(folder, name)) if re.match(r'readme(\.|$)', name, re.I) else None
        section, level = [], 0
        for line in (text or '').split('\n'):
            heading = re.match(r'(#{1,6})\s*(.*)', line)
            if heading and level and len(heading[1]) <= level:
                break
            if heading and not level and re.search(r'licen[cs]e', heading[2], re.I):
                level = len(heading[1])
            if level:
                section.append(line)
        section = '\n'.join(section).strip()
        if re.search(r'copyright|\(c\)|\u00a9|permission is hereby', section, re.I):
            return [section]
    return []


def jar_texts(path):
    with zipfile.ZipFile(path) as jar:
        for item in sorted(jar.infolist(), key=lambda i: i.filename):
            if not item.is_dir() and item.file_size <= LARGEST and is_license_file(os.path.basename(item.filename)):
                yield decode(jar.read(item))


def pom_licenses(path):
    """The licenses that a Maven package's own description names"""
    if not os.path.isfile(path):
        return []
    names = ElementTree.parse(path).getroot().findall('{*}licenses/{*}license/{*}name')
    return [' '.join(n.text.split()) for n in names if n.text and n.text.strip()]


def named(licenses):
    """The licenses of a syft package. It gives a text that it doesn't recognize as a checksum."""
    found = [' '.join((entry.get('spdxExpression') or entry.get('value') or '').split()).strip('"') for entry in licenses]
    return [f for f in dict.fromkeys(found) if f and not f.startswith('sha256:') and len(f) <= 200]


def collect(kind, syft, root):
    found, own = {}, set()
    for package in syft['artifacts']:
        name, version = package['name'], package['version']
        path = package['locations'][0]['path'].lstrip('/')
        folder = os.path.join(root, os.path.dirname(path))
        licenses = named(package['licenses'])
        if kind == 'npm':
            if not NPM.search(os.path.dirname(path)):
                continue
            url = f'https://www.npmjs.com/package/{name}/v/{quote(version)}'
            texts = [read_below(root, f) for f in license_files(folder)]
            texts = texts if any(texts) else readme_texts(root, folder)
        elif kind == 'python':
            # Installed from a folder: the application itself
            direct = read_below(root, os.path.join(folder, 'direct_url.json'))
            if direct and json.loads(direct).get('url', '').startswith('file:'):
                own.add(name)
            url = f'https://pypi.org/project/{quote(name)}/{quote(version)}/'
            texts = [read_below(root, f) for f in python_files(folder)]
            licenses = licenses or python_licenses(folder)
        else:
            # runtime-jars.gradle wrote <group>/<name>-<version>.jar. A package inside a jar is part of that jar.
            if package['metadata'].get('virtualPath', '/' + path).lstrip('/') != path:
                continue
            group, jar = path.split('/')[-2:]
            name, version = re.match(r'(.+?)-(\d.*)\.jar$', jar).groups()
            url = f'https://central.sonatype.com/artifact/{group}/{name}/{quote(version)}'
            name = f'{group}:{name}'
            texts = list(jar_texts(os.path.join(root, path)))
            licenses = licenses or pom_licenses(os.path.join(root, path[:-len('.jar')] + '.pom'))
            # A Maven package that names several licenses leaves the choice
            licenses = [' OR '.join(f'({x})' if ' ' in x else x for x in licenses)] if len(licenses) > 1 else licenses
        entry = found.setdefault((name, version), {
            'type': KINDS[kind], 'name': name, 'version': version, 'url': url, 'licenses': [], 'texts': []})
        entry['licenses'] = list(dict.fromkeys(entry['licenses'] + licenses))
        entry['texts'] = list(dict.fromkeys(entry['texts'] + [t for t in texts if t]))
    packages = [p for key, p in sorted(found.items()) if key[0] not in own]
    if not packages:
        raise LicenseError(f'no {kind} package found')
    return packages


# ---- check

def tokens(expression):
    return re.findall(r'\(|\)|[^\s()]+', expression)


def only_gpl(license_):
    """Whether the license leaves no choice but the GPL or the AGPL. The LGPL, and
    the GPL with an exception (WITH), let an application use the package."""
    words = tokens(license_)
    spdx = re.compile(r'^[A-Za-z0-9.+:-]+$')
    if not all(w in '()' or spdx.match(w) for w in words) or not is_expression(words):
        # Free text such as "GNU General Public License v3 (GPLv3)"
        return bool(re.search(r'\bA?GPL|\bGNU (Affero )?General Public', license_, re.I)) and \
            not re.search(r'lesser|library|exception', license_, re.I)
    position = 0

    def either():
        nonlocal position
        result = both()
        while position < len(words) and words[position].upper() == 'OR':
            position += 1
            result = both() and result
        return result

    def both():
        nonlocal position
        result = single()
        while position < len(words) and words[position].upper() == 'AND':
            position += 1
            result = single() or result
        return result

    def single():
        nonlocal position
        word = words[position]
        position += 1
        if word == '(':
            result = either()
            position += 1
            return result
        if position < len(words) and words[position].upper() == 'WITH':
            position += 2
            return False
        return bool(re.match(r'A?GPL', word, re.I))
    return either()


def is_expression(words):
    """Licenses joined by AND, OR and WITH, with matching parentheses"""
    depth, operand = 0, False
    for word in words:
        if word == '(':
            if operand:
                return False
            depth += 1
        elif word == ')':
            if not operand or not depth:
                return False
            depth -= 1
        elif word.upper() in ('AND', 'OR', 'WITH'):
            if not operand:
                return False
            operand = False
        elif operand:
            return False
        else:
            operand = True
    return operand and depth == 0


def check(packages, accepted):
    """(packages under the GPL or AGPL only, packages without a known license), without the accepted ones"""
    rest = [p for p in packages if p['name'] not in accepted]
    return ([p for p in rest if any(only_gpl(x) for x in p['licenses'])],
            [p for p in rest if not p['licenses']])


def read_accepted(path):
    """Lines "<package> <reason>"; a reason is needed"""
    accepted = {}
    if path and os.path.exists(path):
        for number, line in enumerate(read(path).splitlines(), 1):
            if line.strip() and not line.startswith('#'):
                name, _, reason = line.strip().partition(' ')
                if not reason.strip():
                    raise LicenseError(f'{path}:{number}: "{name}" has no reason')
                accepted[name] = reason.strip()
    return accepted


# ---- build

def cell(text):
    return re.sub(r'([\\|\[\]<>`*_])', r'\\\1', text) if text else UNKNOWN


def fenced(text):
    longest = max((len(run) for run in re.findall(r'~{3,}', text)), default=2)
    fence = '~' * max(3, longest + 1)
    return f'{fence}text\n{text}\n{fence}'


def standard_texts(licenses):
    """For a package without a text: links to the general texts of the licenses it names"""
    names = [w for x in licenses for w in tokens(x) if re.match(r'(MIT|ISC|[A-Za-z0-9]+-[0-9A-Za-z.-]+)$', w)]
    links = [f'[{n}](https://spdx.org/licenses/{n}.html)' for n in dict.fromkeys(names) if not n.endswith('-exception-2.0')]
    return 'none in the package' + (f"; general text: {', '.join(links)}" if links else '')


def manual_part(current):
    if current.count(BEGIN) != 1 or current.count(END) != 1 or current.index(BEGIN) > current.index(END):
        raise LicenseError('the current file has no part between the MANUAL markers')
    return current[current.index(BEGIN):current.index(END) + len(END)]


def merge(lists):
    merged = {}
    for package in (p for packages in lists for p in packages):
        entry = merged.setdefault((package['name'].lower(), package['name'], package['version'], package['type']),
                                  {**package, 'licenses': [], 'texts': []})
        for key in ('licenses', 'texts'):
            entry[key] = list(dict.fromkeys(entry[key] + package[key]))
    return [merged[key] for key in sorted(merged)]


def build(packages, current, name, url):
    if not packages:
        raise LicenseError('there is no package')
    rows, texts = [], {}
    for package in packages:
        marks = []
        for text in package['texts']:
            # The same text once, whatever its spaces and line breaks
            mark = hashlib.sha256(' '.join(text.split()).encode()).hexdigest()[:10]
            texts.setdefault(mark, (text, []))[1].append(f"{package['name']} {package['version']}")
            if mark not in marks:
                marks.append(mark)
        licenses = [f'({x})' if len(package['licenses']) > 1 and ' OR ' in x else x for x in package['licenses']]
        rows.append(f"| [{package['name']}]({package['url']}) | {cell(package['version'])} | {package['type']} | "
                    f"{cell(' AND '.join(licenses))} | "
                    f"{' '.join(f'[{m}](#text-{m})' for m in marks) or standard_texts(package['licenses'])} |")
    sections = [f"### Text {mark}\n\nOf {', '.join(sorted(set(users)))}\n\n{fenced(text)}"
                for mark, (text, users) in sorted(texts.items(), key=lambda t: (t[1][1][0].lower(), t[0]))]
    return '\n'.join([
        f'# Third-party licenses of {name}', '',
        f'The third-party packages that [{name}]({url}) uses or distributes, with their licenses and the copyright '
        'notices and license texts that they bring along.', '',
        'Generated by the license scan (`.github/workflows/license-scan.yaml`) with syft. '
        'Change only the part between the two MANUAL markers by hand.', '',
        manual_part(current), '',
        '## Packages', '',
        f'{len(packages)} packages. The last column leads to the texts.', '',
        '| Package | Version | Type | License | Texts |', '|---|---|---|---|---|', *rows, '',
        '## License texts', '', '\n\n'.join(sections) or 'The packages bring none along.', ''])


# ---- compare

def difference(old, new):
    """Markdown on what differs, or None"""
    if old == new:
        return None

    def table(text):
        return {f'{n} {v} ({t})': l for n, v, t, l in ROW.findall(text)}
    before, after = table(old), table(new)
    lines = []
    for title, names, source in (('Added', after.keys() - before.keys(), after),
                                 ('Removed', before.keys() - after.keys(), before)):
        if names:
            lines += [f'{title} ({len(names)}):', '', *(f'- {n}: {source[n]}' for n in sorted(names)), '']
    changed = sorted(n for n in before.keys() & after.keys() if before[n] != after[n])
    if changed:
        lines += [f'Other license ({len(changed)}):', '', *(f'- {n}: {before[n]} -> {after[n]}' for n in changed), '']
    return '\n'.join(lines).rstrip() or 'The same packages with the same licenses; a text or a detail differs.'


# ---- command line

def read(path):
    with open(path, encoding='utf-8', newline='') as file:
        return file.read()


def write(path, text):
    with open(path + '.tmp', 'w', encoding='utf-8', newline='') as file:
        file.write(text)
    os.replace(path + '.tmp', path)


def main():
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    commands = parser.add_subparsers(dest='command', required=True)
    one = commands.add_parser('collect')
    one.add_argument('--kind', required=True, choices=KINDS)
    one.add_argument('--syft', required=True, help="syft's JSON of the folder")
    one.add_argument('--root', required=True, help='the folder')
    one.add_argument('--output', required=True)
    make = commands.add_parser('build')
    make.add_argument('--current', required=True, help='the file as it is now, for the part maintained by hand')
    make.add_argument('--name', required=True, help='the name of the project')
    make.add_argument('--url', required=True, help='the address of the project')
    make.add_argument('--output', required=True)
    make.add_argument('packages', nargs='+', help='files that collect wrote')
    same = commands.add_parser('compare')
    same.add_argument('old')
    same.add_argument('new')
    judge = commands.add_parser('check')
    judge.add_argument('--accepted', help='lines "<package> <reason>"')
    judge.add_argument('packages', nargs='+', help='files that collect wrote')
    args = parser.parse_args()
    try:
        if args.command == 'collect':
            packages = collect(args.kind, json.loads(read(args.syft)), args.root)
            write(args.output, json.dumps(packages, indent=1))
            print(f"{args.output}: {len(packages)} packages, {sum(not p['licenses'] for p in packages)} without a known "
                  f"license, {sum(not p['texts'] for p in packages)} without a license text")
            return 0
        if args.command == 'compare':
            lines = difference(read(args.old), read(args.new))
            print(lines or '', end='\n' if lines else '')
            return 1 if lines else 0
        packages = merge(json.loads(read(path)) for path in args.packages)
        if args.command == 'build':
            write(args.output, build(packages, read(args.current), args.name, args.url))
            print(f'{args.output}: {len(packages)} packages')
            return 0
        forbidden, unknown = check(packages, read_accepted(args.accepted))
        for title, found in (('Under the GPL or the AGPL only', forbidden), ('License not known', unknown)):
            if found:
                print(f'{title} ({len(found)}):\n')
                print('\n'.join(f"- {p['name']} {p['version']} ({p['type']}): "
                                f"{' AND '.join(p['licenses']) or UNKNOWN}" for p in found) + '\n')
        if not forbidden:
            print(f'None of the {len(packages)} packages is under the GPL or the AGPL only, apart from accepted ones.')
        return 1 if forbidden else 0
    except (LicenseError, OSError, ValueError, KeyError, ElementTree.ParseError, zipfile.BadZipFile) as error:
        print(f'error: {type(error).__name__}: {error}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.exit(main())
