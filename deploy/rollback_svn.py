#!/usr/bin/env python3
"""Preview or commit the reverse of one recorded ACEO landing-page deployment.

Usage: python3 rollback_svn.py --deployment /path/to/backup/deployment.json
Add --commit to perform the rollback and record a new SVN revision.
Credentials are requested without echo and are never saved.
"""

import argparse
import getpass
import json
from pathlib import Path
import re
import subprocess
import tempfile
import xml.etree.ElementTree as ET


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--deployment', required=True, type=Path)
    parser.add_argument('--commit', action='store_true')
    args = parser.parse_args()
    metadata = json.loads(args.deployment.read_text())
    revision = metadata['committed_revision']
    assert revision.isdigit()
    working_copy = Path(metadata['working_copy'])
    status = subprocess.check_output(['svn', 'status', '--xml'], cwd=working_copy, text=True)
    assert not ET.fromstring(status).findall('.//entry'), 'Working copy has local changes; resolve them before rollback'
    password = getpass.getpass('SVN password (input hidden, not cached): ')
    with tempfile.TemporaryDirectory(prefix='aceo-svn-rollback-') as config:
        flags = ['--username', 'quangtd', '--password-from-stdin', '--non-interactive', '--no-auth-cache',
                 '--trust-server-cert-failures', 'unknown-ca,cn-mismatch', '--config-dir', config]

        def svn(*parameters):
            result = subprocess.run(['svn', *map(str, parameters), *flags], cwd=working_copy,
                                    input=password + '\n', capture_output=True, text=True, timeout=240)
            if result.returncode:
                raise RuntimeError(result.stderr.strip())
            print(result.stdout, end='')
            return result.stdout

        # Update to retain other commits and refuse to merge over local edits.
        svn('update', '--ignore-externals')
        merge = ['merge', '--ignore-ancestry', '--depth', 'infinity', '-c', '-' + revision,
                 metadata['svn_url'], '.']
        if not args.commit:
            svn(*merge, '--dry-run')
            print('Preview only. No files or revisions were changed by the reverse merge.')
            return
        svn(*merge)
        status = ET.fromstring(subprocess.check_output(['svn', 'status', '--xml'], cwd=working_copy, text=True))
        assert not any(e.find('wc-status').get('item') == 'conflicted' for e in status.findall('.//entry')), 'Rollback has conflicts; no commit performed'
        output = svn('commit', '-m', 'Rollback ACEO landing-page deployment r' + revision)
        match = re.search(r'Committed revision (\d+)\.', output)
        assert match, 'Check SVN output to verify the rollback revision'
        metadata['rollback_revision'] = match.group(1)
        args.deployment.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
