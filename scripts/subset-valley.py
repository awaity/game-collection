"""Make the browser-only Valley font from LXGW WenKai Medium using fontTools."""
import hashlib
import json
from pathlib import Path
from sys import argv
from fontTools import subset

root=Path(__file__).resolve().parents[1]
source=Path(argv[1]); data=source.read_bytes()
assert hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()=='8776123c24ebf011b0ecc6923708cef2d9cadfb0'
content=''.join(chr(i) for i in range(32,127))+'上一页下一页继续挑战开始游戏单人双人合作返回大厅暂停关卡每日三关练习秘籍最高分奖励声音开关本局记录选择胜利未通关休息一下开一局'
content+=json.dumps(json.loads((root/'catalog/games.json').read_text()),ensure_ascii=False)
for pattern in ('apps/portal/src/*vue','apps/portal/public/404.html','shared/entrance.js','packages/arcade/src/*.ts',
                'packages/platform/src/progression*.ts','games/*/src/game.ts','games/*/src/render/ui.ts',
                'games/*/assets/scripts/hud.ts','games/*/assets/scripts/FinalDoor.ts',
                'games/*/assets/scripts/SurgeSquad.ts','games/volley-run/index.html','games/volley-run/src/ui/*.js'):
    for file in root.glob(pattern):content+=file.read_text()
settings=subset.Options();settings.flavor='woff';settings.recalc_timestamp=False
font=subset.load_font(str(source),settings)
sub=subset.Subsetter(options=settings);sub.populate(text=content);sub.subset(font)
subset.save_font(font,str(root/'apps/portal/public/wash/valley.woff'),settings)
