# 공유 그림: 성분표 모양, 빨간 줄 하나
import json, os
from PIL import Image, ImageDraw, ImageFont
B='C:/Windows/Fonts/malgunbd.ttf' if os.name=='nt' else '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
os.makedirs('docs/og',exist_ok=True)
for o in json.load(open('data/og.json',encoding='utf-8')):
    if o['id']=='home':  # 첫 화면: 앞면(먹색)과 뒷면(성분표)
        im=Image.new('RGB',(1200,630),'white'); d=ImageDraw.Draw(im); t=lambda s:ImageFont.truetype(B,s)
        d.rectangle((40,40,610,590),fill='#14110f'); d.multiline_text((80,100),'일본에서 산 약,\n한국에서\n뺏길까요?',font=t(68),fill='white',spacing=22); d.text((80,500),'뺏길 약',font=t(40),fill='white')
        d.rectangle((640,40,1160,590),outline='#14110f',width=8); y=62
        for r in ('이부프로펜','산화마그네슘','무수카페인'):
            d.text((674,y+22),r,font=t(38),fill='#14110f'); y+=108; d.line((644,y,1156,y),fill='#14110f',width=3)
        d.rectangle((648,y+2,1152,582),fill='#d3210b'); d.multiline_text((674,y+32),'알릴이소프로필\n아세틸우레아',font=t(50),fill='white',spacing=14)
        im.save('docs/og/home.png',optimize=True); continue
    im=Image.new('RGB',(1200,630),'white'); d=ImageDraw.Draw(im); d.rectangle((40,40,1160,590),outline='#14110f',width=8)
    size=84
    while True:
        f=ImageFont.truetype(B,size)
        if max(d.textlength(l,font=f) for l in o['big'].split('\n'))<=1020 or size<40: break
        size-=4
    d.multiline_text((88,110),o['big'],font=f,fill='#14110f',spacing=22)
    d.rectangle((40,430,1160,590),fill='#14110f' if o.get('ok') else '#d3210b'); s=48
    while d.textlength(o['small'],font=ImageFont.truetype(B,s))>1020: s-=2
    d.text((88,510),o['small'],font=ImageFont.truetype(B,s),fill='white',anchor='lm'); im.save(f"docs/og/{o['id']}.png",optimize=True)
