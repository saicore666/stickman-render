from PIL import Image, ImageDraw
import os, shutil
root=os.path.expanduser('~/workspace/game-mmorpg/godot-mistvale')
raw=os.path.join(root,'assets-hd-raw/neo-ui-generate')
sheets={
'44b12352':['menu-upgrade','menu-equip','menu-skill','menu-job','menu-teman','menu-gacha','menu-dungeon','menu-tambang','menu-quest','menu-shop'],
'80ed055f':['atk','hp','pemulihan','kecepatan-serang','peluang-kritikal','damage-kritikal','double-shot','triple-shot','damage-monster','greater-atk'],
'e1f7593c':['gold','gem','peti','kunci','tiket','beliung','bom','bor','peta','kompas'],
'0a35491d':['senjata','armor','cincin','kalung','anting','mainan','skill-api','skill-air','skill-petir','skill-sembuh']}
files=os.listdir(raw)
def clean(cell):
    im=cell.convert('RGBA')
    # flood fill near-white from borders using mask
    w,h=im.size; px=im.load(); seen=set(); stack=[]
    for x in range(w): stack += [(x,0),(x,h-1)]
    for y in range(h): stack += [(0,y),(w-1,y)]
    while stack:
        x,y=stack.pop()
        if (x,y) in seen or x<0 or y<0 or x>=w or y>=h: continue
        r,g,b,a=px[x,y]
        if r<235 or g<235 or b<235: continue
        seen.add((x,y)); px[x,y]=(255,255,255,0)
        stack += [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
    bbox=im.getbbox(); im=im.crop(bbox)
    # pad to square 512, icon max 448
    im.thumbnail((448,448),Image.LANCZOS)
    out=Image.new('RGBA',(512,512),(0,0,0,0)); out.alpha_composite(im,((512-im.width)//2,(512-im.height)//2)); return out
count=0
for key,names in sheets.items():
    f=[x for x in files if key in x and x.endswith('.webp')][0]
    im=Image.open(os.path.join(raw,f)).convert('RGB'); W,H=im.size
    for i,name in enumerate(names):
        c,r=i%5,i//5
        cell=im.crop((round(c*W/5),round(r*H/2),round((c+1)*W/5),round((r+1)*H/2)))
        icon=clean(cell)
        if name.startswith('menu-'):
            dests=[os.path.join(root,'assets/ikon/menu',name+'.png'),os.path.join(root,'assets/hd/menu',name.replace('menu-','')+'.png')]
            # check hd menu naming later
        else:
            dests=[os.path.join(root,'assets/ikon-hd',name+'.png')]
        for d in dests:
            os.makedirs(os.path.dirname(d),exist_ok=True); icon.save(d,optimize=True)
        count+=1
print('icons',count)
