"""Archive the versioned app bundles from the two matching offline projects."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
import re
import subprocess
import sys

base = Path(__file__).resolve().parent
game = base.parent
android = base / "Android"
ios = base / "iOS"
device = base / "iOS自测版"

def setting(pattern, text):
    values = set(re.findall(pattern, text, flags=re.M))
    if len(values) != 1:
        raise ValueError("工程版本号缺失或不一致 " + pattern)
    return values.pop()

config = (ios / "Mipu.xcodeproj/project.pbxproj").read_text(encoding="utf-8")
version = setting(r'MARKETING_VERSION = "([\d.]+)";', config)
build = setting(r'CURRENT_PROJECT_VERSION = "(\d+)";', config)
script = (android / "build.sh").read_text(encoding="utf-8")
assert setting(r"^version=([\d.]+)$", script) == version
assert setting(r"^buildCode=(\d+)$", script) == build
apk = base / f"半两米铺-{version}.apk"
source = base / f"半两米铺-双端源码-{version}.zip"
iphone = base / f"半两米铺-iPhone工程-{version}.zip"
test = device / f"半两米铺-iPhone自测-{version}.zip"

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
    assert z.read("assets/game.html") == (ios/"Mipu/game.html").read_bytes() == (android/"app/src/main/assets/game.html").read_bytes(), "请先重新生成双端游戏资源并构建 APK"
# 在内存中重新生成页面，核对游戏、分享和备份入口，旧资源无法混入本次归档。
subprocess.run(["node", str(base/"生成游戏.cjs"), "--check"], check=True)
iosfiles = select(ios, {'.md','.sh','.swift','.html','.png','.json','.storyboard','.xcprivacy','.plist','.pbxproj','.xcscheme'})
pack(iphone, ios, f"半两米铺-iPhone-{version}", iosfiles)
subprocess.run([sys.executable, str(device / "打包自测工程.py")], check=True)
files = iosfiles + select(android, {'.md','.sh','.java','.xml','.html','.png'})
files += select(base/"共享", {'.js','.css'}) + [base/"生成游戏.cjs",base/"归档.py"]
files += select(device, {'.md','.command','.py','.sh'})
files += [game/s for s in ("春衫.cjs","米铺模板.html","半两米铺.html","角色.json","打包.cjs","美术/游戏图包.json","美术/街坊合影.jpg","美术/河畔四邻.jpg","美术/icon180.png","美术/icon192.png","美术/icon512.png")]
# 与网页构建的平级模块对应，不递归打入历史版本。
files += [game/'美术'/n for n in ('米兜原画.png','米兜四衣.png')]
files += sorted((game/'美术'/'经营').glob('*.jpg'))
files += sorted((game/'美术'/'奇遇').glob('*'))
files += [game/'美术'/'米香原画'/n for n in ('堂食.webp','开窗.webp')]
files += sorted(game.glob('*.js')) + sorted(game.glob('*.css'))
for filename in ('农趣图.js','田园.js','田园.css'):
    if game/filename not in files:
        raise FileNotFoundError(filename)
files += [base/'源码说明.md']
pack(source, game, f"半两米铺-{version}", files)
(base/"SHA256.txt").write_text(''.join(sha256(p.read_bytes()).hexdigest()+'  '+p.relative_to(base).as_posix()+'\n' for p in (apk,iphone,test,source)),encoding='utf-8')
