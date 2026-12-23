#!/usr/bin/env python3
"""Generate crawlable theme/language pages and matching social cards after Jekyll."""
import argparse, hashlib, json, re, subprocess, shutil
from datetime import datetime
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, features

DEFAULT=41
SIZE=(1200,630)
BASE='https://maanmayidd.github.io/shravanam-lab/'
def rgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def hexcolor(c): return '#'+''.join('%02X'%x for x in c)
def mix(a,b,t): return hexcolor(tuple(int(x+(y-x)*t+0.5) for x,y in zip(rgb(a),rgb(b))))
def luminosity(c):
    def f(v):
        v=v/255
        return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return sum(w*f(v) for w,v in zip((.2126,.7152,.0722),rgb(c)))
def strong(c):
    for _ in range(25):
        if 1.05/(luminosity(c)+.05)>=4.6: break
        c=mix(c,'#000000',.08)
    return c
def theme(p):
    if p['id']==DEFAULT:
        return dict(accent='#D91E50',buttonEnd='#C91D68',bright='#F23667',light='#FCE8EF',soft='#FFF3F6',border='#EBCDD7')
    return dict(accent=strong(p['start']),buttonEnd=strong(mix(p['start'],p['end'],.18)),bright=p['start'],light=mix(p['end'],'#FFFFFF',.24),soft=mix(p['end'],'#FFFFFF',.60),border=mix(p['start'],'#FFFFFF',.55))
def font_path(family,style):
    return subprocess.check_output(['fc-match','-f','%{file}',family+':style='+style],text=True).strip()
assert features.check('raqm'), 'Pillow must support RAQM for correctly shaped Odia'
FONT={}
for lang,fam in [('en','DejaVu Sans'),('or','Noto Sans Oriya')]:
    for bold,style in [(False,'Regular'),(True,'Bold')]:
        path=font_path(fam,style)
        if lang=='or' and not re.search(r'Oriya|Odia',path,re.I):
            raise RuntimeError('Odia font not installed: '+path)
        FONT[lang,bold]=path
def font(lang,bold,n):
    return ImageFont.truetype(FONT[lang,bold],n,layout_engine=ImageFont.Layout.RAQM)
def wrapped(draw,txt,lang,max_width,max_lines=3):
    for sz in range(62,34,-2):
        f=font(lang,True,sz)
        lines=[]; line=''
        for word in txt.split():
            next_line=(line+' '+word).strip()
            if line and draw.textlength(next_line,font=f)>max_width:
                lines.append(line);line=word
            else: line=next_line
        if line: lines.append(line)
        if len(lines)<=max_lines and max(draw.textlength(x,font=f) for x in lines)<=max_width:
            return lines,f
    raise ValueError('Title does not fit: '+txt)
def gradient_image(a,b,w,h):
    # Draw diagonal gradient at 1/4 size; upscale for smooth card edges.
    aw,bw=rgb(a),rgb(b)
    gw,gh=w//4,h//4
    img=Image.new('RGB',(gw,gh))
    img.putdata([tuple(round(x+(y-x)*(.7*i/max(1,gw-1)+.3*j/max(1,gh-1))) for x,y in zip(aw,bw)) for j in range(gh) for i in range(gw)])
    return img.resize((w,h),Image.Resampling.BILINEAR)
def card(lesson,p,t,language,path):
    oriya=language=='or'
    img=gradient_image(t['light'],'#FFFFFF',*SIZE)
    d=ImageDraw.Draw(img)
    # Pale central surface and accent spine; brand palette repeats on petals and controls.
    d.rounded_rectangle((40,40,1160,590),radius=36,fill='#FFFFFF',outline=t['border'],width=3)
    d.rounded_rectangle((40,40,60,590),radius=10,fill=t['bright'])
    d.rounded_rectangle((865,72,1127,556),radius=30,fill=t['light'])
    # Original geometric lotus/circle ornament.
    cx,cy=996,282
    d.ellipse((905,188,1087,370),fill=t['soft'],outline=t['border'],width=3)
    for a in [0,45,90,135]:
        import math
        layer=Image.new('RGBA',(202,202)); ld=ImageDraw.Draw(layer)
        ld.ellipse((76,12,126,190),outline=t['accent'],width=7)
        layer=layer.rotate(a,resample=Image.Resampling.BICUBIC)
        img.paste(layer,(cx-101,cy-101),layer)
    d=ImageDraw.Draw(img)
    d.ellipse((975,261,1017,303),fill=t['accent'])
    d.text((88,79),'ଶ୍ରବଣମ୍ ଲ୍ୟାବ୍' if oriya else 'Shravanam Lab',font=font(language,True,36),fill=t['accent'])
    d.text((88,132),'Mission PIE 108',font=font('en',False,24),fill='#514A52')
    d.line((88,178,817,178),fill=t['border'],width=3)
    sh='ଶ୍ରୀମଦ୍ ଭାଗବତ' if oriya else 'Srimad Bhagavatam'
    separator="  –  " if oriya else "  •  "
    scripture=(lesson.get("scriptureLabelOr") if oriya else lesson.get("scriptureLabel")) or (f"{sh}{separator}{lesson['canto']}.{lesson['chapter']}"+(f".{lesson['verses']}" if lesson.get('verses') else ''))
    d.text((88,205),scripture,font=font(language,True,28),fill=t['accent'])
    title=lesson['titleOr' if oriya else 'title']
    lines,f=wrapped(d,title,language,725)
    y=268
    for line in lines:
        bbox=d.textbbox((0,0),line,font=f)
        d.text((88,y-bbox[1]),line,font=f,fill='#211D29')
        y+=max(f.size+12,bbox[3]-bbox[1]+14)
    if y>500: raise ValueError('Title overlaps footer: '+title)
    label='ସାରାଂଶ, ପ୍ରଶ୍ନୋତ୍ତର, ଜୀବନରେ ପ୍ରୟୋଗ' if oriya else 'Summary · Questions · Apply in life'
    d.text((88,522),label,font=font(language,False,26),fill=t['accent'])
    pill='ଓଡ଼ିଆ' if oriya else 'English'
    d.rounded_rectangle((891,432,1101,493),radius=22,fill=t['accent'])
    pf=font(language,True,27); w=d.textlength(pill,font=pf); box=d.textbbox((0,0),pill,font=pf)
    d.text((996-w/2,463-(box[3]+box[1])/2),pill,fill='#FFFFFF',font=pf)
    img.save(path,optimize=True)
def lesson_slugs(lessons):
    """Date + verified scripture reference, without guessing missing metadata."""
    used=set()
    slugs={}
    for lesson in lessons:
        date=''
        for fmt in ('%d %B %Y','%d %b %Y','%Y-%m-%d','%d.%m.%Y'):
            try:
                date=datetime.strptime(lesson.get('date',''),fmt).strftime('%Y-%m-%d')+'-'
                break
            except (ValueError,TypeError):
                pass
        ref=lesson.get("slugRef") or f"sb-{lesson['canto']:02d}-{lesson['chapter']:02d}"
        verses=str(lesson.get('verses','')).strip()
        if re.fullmatch(r'\d+(?:\s*[-–—]\s*\d+)?',verses):
            ref+='-'+'-'.join(f'{int(v):02d}' for v in re.findall(r'\d+',verses))
        base=date+ref
        slug=base
        n=2
        while slug in used:
            slug=f'{base}-part-{n}'
            n+=1
        used.add(slug)
        slugs[lesson['id']]=slug
    return slugs

def version_script(html,version):
    return re.sub(r'src="app\.js(?:\?[^"]*)?"',f'src="app.js?v={version}"',html)

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,default=Path('.'));ap.add_argument('--output',type=Path,default=Path('_site'));ap.add_argument('--only',type=int,nargs='*');a=ap.parse_args()
    a.output.mkdir(parents=True,exist_ok=True)
    # Change cache keys whenever learning content or its renderer changes.
    version=hashlib.sha256((a.source/'lessons.json').read_bytes()+(a.source/'app.js').read_bytes()).hexdigest()[:16]
    lessons=json.loads((a.source/'lessons.json').read_text())
    palettes=json.loads((a.source/'palettes.json').read_text())['palettes']
    assert {p['id'] for p in palettes}==set(range(1,109)), 'Expected all 108 ColorsLab palettes'
    tokens={str(p['id']):theme(p) for p in palettes}
    (a.output/'theme-tokens.json').write_text(json.dumps(tokens,separators=(',',':')))
    slugs=lesson_slugs(lessons)
    (a.output/'lesson-slugs.json').write_text(json.dumps(slugs,separators=(',',':')))
    index=a.output/'index.html'
    if index.exists():
        index.write_text(version_script(index.read_text(),version))
    for l in lessons:
        for language in ('en','or'):
            stem=l['id']+('-or' if language=='or' else '')
            template=(a.source/f'lesson-{stem}.html').read_text()
            for p in palettes:
                if a.only and p['id'] not in a.only: continue
                suffix='' if p['id']==DEFAULT else f"-theme-{p['id']}"
                page=f'lesson-{stem}{suffix}.html'; image=f'og-{stem}{suffix}.png'
                localized='odia' if language=='or' else 'english'
                readable=f'{slugs[l["id"]]}-{localized}{suffix}.html'
                # Both legacy and readable routes serve the same lesson, and
                # canonical/OG URL points at the date-and-scripture route.
                html=version_script(template.replace(f'lesson-{stem}.html',readable).replace(f'og-{stem}.png',image+'?v=pie-colors-1'),version)
                html=re.sub(r'<body(?:\s+data-theme-id="\d+")?',f'<body data-theme-id="{p["id"]}"',html,count=1)
                (a.output/page).write_text(html)
                (a.output/readable).write_text(html)
                if p["id"]==DEFAULT and l.get("scriptureLabel") and (a.source/f"og-{stem}.png").is_file():
                    shutil.copyfile(a.source/f"og-{stem}.png",a.output/image)
                else:
                    card(l,p,tokens[str(p['id'])],language,a.output/image)
    print(f"Generated themed sharing pages and cards for {len(lessons)} lessons; {len(palettes)} palettes.")
if __name__=='__main__': main()


