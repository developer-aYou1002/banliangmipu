"""Bundle a complete self-contained iPhone project and its local build helpers."""
from pathlib import Path
import hashlib, zipfile, re
here = Path(__file__).resolve().parent
project = here.parent/'iOS'
build = (project/'Mipu.xcodeproj/project.pbxproj').read_text(encoding='utf8')
versions = set(re.findall(r'MARKETING_VERSION = "([0-9.]+)"', build))
assert len(versions) == 1
version = versions.pop()
numbers = set(re.findall(r'CURRENT_PROJECT_VERSION = "(\d+)"', build))
assert len(numbers) == 1
assert version in (here / '先看这里.md').read_text(encoding='utf8')
name = f'半两米铺-iPhone自测-{version}'
archive = here/(name+'.zip')
items = [('先看这里.md',here/'先看这里.md'),('打开自测工程.command',here/'打开自测工程.command'),('构建未签名IPA.sh',here/'构建未签名IPA.sh')]
for item in sorted(project.rglob('*')):
    rel = item.relative_to(project)
    if not item.is_file() or any(p.startswith('.') or p=='xcuserdata' for p in rel.parts):
        continue
    if item.suffix in {'.swift','.plist','.storyboard','.json','.xcprivacy','.pbxproj','.xcscheme','.png','.html','.md','.sh'}:
        items.append((rel.as_posix(),item))
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
    for rel,item in items:
        assert not item.is_symlink() and item.stat().st_size
        z.write(item,name+'/'+rel)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert z.read(name+'/Mipu/game.html')==(project/'Mipu/game.html').read_bytes()
    assert z.read(name+'/Mipu.xcodeproj/project.pbxproj')
    assert all(b'/Users/' not in z.read(k) for k in z.namelist() if not k.endswith('.png'))
    assert len(z.namelist())==len(set(z.namelist()))
    print(archive.name, len(z.namelist()),archive.stat().st_size)
(here/(archive.name+'.sha256')).write_text(hashlib.sha256(archive.read_bytes()).hexdigest()+'  '+archive.name+'\n')
