"""Create the two mobile source archives from explicit, credential-free inputs."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
import re

base = Path(__file__).resolve().parent
game = base.parent
android = base / "Android"
ios = base / "iOS"
apk = base / "半两米铺-1.2.1.apk"
source = base / "半两米铺-双端源码.zip"
iphone = base / "半两米铺-iPhone工程.zip"

def select(root, suffix):
    return [p for p in sorted(root.rglob("*")) if p.suffix in suffix and p.is_file()
            and not any(part.startswith(".") or part == "xcuserdata" for part in p.relative_to(root).parts)]

def pack(path, root, folder, files):
    with ZipFile(path, 'w', compression=ZIP_DEFLATED, compresslevel=8) as out:
        for p in files:
            assert p.is_file() and not p.is_symlink() and p.resolve().is_relative_to(root)
            assert not re.search('(?i)(private.key|keystore|key.pass|[.]p12|mobileprovision)',p.name)
            out.write(p, folder+'/'+p.relative_to(root).as_posix())
    with ZipFile(path) as z:
        assert z.testzip() is None
        assert len(z.namelist()) == len(set(z.namelist()))
        print(path.name, len(z.namelist()), path.stat().st_size)

with ZipFile(apk) as z:
    assert z.testzip() is None
    assert z.read("assets/game.html") == (ios/"Mipu/game.html").read_bytes() == (android/"app/src/main/assets/game.html").read_bytes()
iosfiles = select(ios, {'.md','.sh','.swift','.html','.png','.json','.storyboard','.xcprivacy','.plist','.pbxproj','.xcscheme'})
pack(iphone, ios, "半两米铺-iPhone", iosfiles)
files = iosfiles + select(android, {'.md','.sh','.java','.xml','.html','.png'})
files += select(base/"共享", {'.js','.css'}) + [base/"生成游戏.cjs",base/"归档.py"]
files += [game/s for s in ("米铺模板.html","半两米铺.html","角色.json","打包.cjs","美术/游戏图包.json","美术/icon180.png","美术/icon192.png","美术/icon512.png")]
files += sorted(game.glob('*.js')) + sorted(game.glob('*.css'))
files += [base/'源码说明.md']
pack(source, game, "半两米铺-1.2.1", files)
(base/"SHA256.txt").write_text(''.join(sha256(p.read_bytes()).hexdigest()+'  '+p.name+'\n' for p in (apk,iphone,source)),encoding="utf-8")
