#!/usr/bin/env python3
from PIL import Image, ImageFilter, ImageEnhance
from pathlib import Path
import math
root=Path(__file__).resolve().parents[1]
raw=root/'assets-hd-raw'
files={
 'latar':raw/'media-generation-create-one-hd-game-background-0-46797128-d3bc-40a3-9ad8-d83158b0629f.webp',
 'menu':raw/'media-generation-create-one-hd-mobile-rpg-menu-0-00aced41-b039-4efc-9b86-d5aefc2a54cc.webp',
 'monster':raw/'media-generation-create-one-hd-mobile-rpg-monst-0-7e6727cc-a2df-4f5f-bc5f-78c96de0c757.webp',
 'hero':raw/'media-generation-create-one-hd-mobile-rpg-hero-0-a8563268-8d77-42fa-8502-14e4592225e0.webp'}

def cell(im, cols, rows, i, inset=0):
    w,h=im.size; cw,ch=w//cols,h//rows; x=(i%cols)*cw; y=(i//cols)*ch
    return im.crop((x+inset,y+inset,x+cw-inset,y+ch-inset))

def chroma(im):
    im=im.convert('RGBA'); px=im.load(); w,h=im.size
    for y in range(h):
        for x in range(w):
            r,g,b,a=px[x,y]
            # distance from magenta; purple subjects have lower R/B or higher G
            d=math.sqrt((255-r)**2+g*g+(255-b)**2)
            if d<95: alpha=0
            elif d<190: alpha=int(255*(d-95)/95)
            else: alpha=255
            if alpha<255:
                # despill magenta fringe
                excess=max(0,min(r,b)-g)
                r=max(0,r-excess//2); b=max(0,b-excess//2)
            px[x,y]=(r,g,b,alpha)
    return im

def trim_square(im,size=512,pad=18):
    bbox=im.getchannel('A').getbbox()
    if bbox: im=im.crop(bbox)
    im.thumbnail((size-pad*2,size-pad*2),Image.LANCZOS)
    out=Image.new('RGBA',(size,size),(0,0,0,0))
    out.alpha_composite(im,((size-im.width)//2,size-pad-im.height))
    return out

# Backgrounds
names=['desa-kertawangi','ladang-sungai','hutan-pinus','danau-cermin','tebing-angin','lembah-kabut','reruntuhan-selatan','gua-kristal']
im=Image.open(files['latar']).convert('RGB')
for i,n in enumerate(names):
    c=cell(im,2,4,i,10).resize((1536,768),Image.LANCZOS)
    c=ImageEnhance.Sharpness(c).enhance(1.15)
    c.save(root/f'assets/latar/latar-{n}.png',optimize=True)

# Menu icons
menu=['upgrade','equip','skill','job','teman','gacha','dungeon','tambang','quest','shop']
(root/'assets/ikon/menu').mkdir(parents=True,exist_ok=True)
im=Image.open(files['menu'])
for i,n in enumerate(menu):
    trim_square(chroma(cell(im,5,2,i)),512,14).save(root/f'assets/ikon/menu/menu-{n}.png',optimize=True)

# Monsters
mons=['slime-daun','jamur-berjalan','goblin-rimba','kepiting-danau','serigala-kabut','capung-kaca','kura-danau','slime-api','slime-es','slime-kabut','roh-kunang','golem-kristal']
im=Image.open(files['monster'])
for i,n in enumerate(mons):
    trim_square(chroma(cell(im,4,3,i)),512,12).save(root/f'assets/monster/monster-{n}.png',optimize=True)

# Heroes + subtle frame variants from same HD sprite
jobs=['pedang','busur','tongkat']
im=Image.open(files['hero'])
for i,job in enumerate(jobs):
    base=trim_square(chroma(cell(im,3,1,i)),512,10)
    base.save(root/f'assets/player/player-{job}-diam.png',optimize=True)
    for f in range(1,5):
        dy=[0,-7,0,-7][f-1]; ang=[-1.2,0,1.2,0][f-1]
        v=base.rotate(ang,resample=Image.BICUBIC,center=(256,470))
        out=Image.new('RGBA',(512,512),(0,0,0,0)); out.alpha_composite(v,(0,dy))
        out.save(root/f'assets/player/player-{job}-jalan-{f}.png',optimize=True)
    for f in range(1,5):
        dx=[-5,4,13,4][f-1]; ang=[2,-2,-5,-1][f-1]
        v=base.rotate(ang,resample=Image.BICUBIC,center=(256,470))
        out=Image.new('RGBA',(512,512),(0,0,0,0)); out.alpha_composite(v,(dx,0))
        out.save(root/f'assets/player/player-{job}-serang-{f}.png',optimize=True)
print('aset HD terpasang: 8 latar, 10 ikon menu, 12 monster, 3 hero x9 frame')
