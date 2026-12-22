# 공유 그림: 성분표 모양, 빨간 줄 하나
import json, os
from PIL import Image, ImageDraw, ImageFont
B='C:/Windows/Fonts/malgunbd.ttf' if os.name=='nt' else '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
os.makedirs('docs/og',exist_ok=True)
for o in json.load(open('data/og.json',encoding='utf-8')):
    im=Image.new('RGB',(1200,630),'white'); d=ImageDraw.Draw(im); d.rectangle((40,40,1160,590),outline='#14110f',width=8)
    size=84
    while True:
        f=ImageFont.truetype(B,size)
        if max(d.textlength(l,font=f) for l in o['big'].split('\n'))<=1020 or size<40: break
        size-=4
    d.multiline_text((88,110),o['big'],font=f,fill='#14110f',spacing=22)
    d.rectangle((40,430,1160,590),fill='#d3210b'); s=48
    while d.textlength(o['small'],font=ImageFont.truetype(B,s))>1020: s-=2
    d.text((88,510),o['small'],font=ImageFont.truetype(B,s),fill='white',anchor='lm'); im.save(f"docs/og/{o['id']}.png",optimize=True)
