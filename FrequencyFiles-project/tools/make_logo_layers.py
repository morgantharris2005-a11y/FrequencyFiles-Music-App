import numpy as np, cv2, sys, json
from PIL import Image, ImageDraw
from scipy import ndimage
# Splits the logo into the turntable (arm painted out) and the tonearm, for the spinning-record animation.
# Usage: pip install pillow numpy opencv-python scipy   then   python tools/make_logo_layers.py
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'design-source','frequencyfiles-logo.png')
OUT=os.path.join(ROOT,'design-source','logo-layers')
os.makedirs(OUT,exist_ok=True)
# after running, convert logo-base.png / logo-arm.png to WebP (1014px wide) as src/assets/images/logo-turntable.webp / logo-tonearm.webp
im=np.array(Image.open(SRC).convert('RGBA'))
H,W=im.shape[:2]
POLY=[(799,174),(812,166),(826,170),(836,200),(848,240),(858,268),(861,290),(854,305),(822,330),(806,343),
      (790,360),(770,382),(756,400),(708,394),(706,355),(742,332),(768,318),(792,316),(822,296),(834,282),(834,268),(824,240),(812,210),(802,188)]
PIVOT=(812,150)
m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(POLY,fill=255); poly=np.array(m)>0
dark=(im[...,0]<150)&(im[...,3]>60)
core=ndimage.binary_closing(poly&dark,structure=np.ones((3,3)),iterations=3)
arm=ndimage.binary_fill_holes(core)&poly
# keep only the component(s) connected to the arm body
lab,n=ndimage.label(arm); sizes=ndimage.sum(arm,lab,range(1,n+1)); keep=[i+1 for i,s in enumerate(sizes) if s>150]
arm=np.isin(lab,keep)
arm_soft=cv2.GaussianBlur(ndimage.binary_dilation(arm,iterations=1).astype(np.float32),(3,3),0)
piece=im.copy(); piece[...,3]=(np.minimum(im[...,3]/255.0,arm_soft)*255).astype(np.uint8)
ys,xs=np.nonzero(piece[...,3]>0); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
Image.fromarray(piece[y0:y1,x0:x1]).save(OUT+'/logo-arm.png')
# base: remove the arm and fill from its surroundings
hole=ndimage.binary_dilation(arm|poly,iterations=4); hole[:172]=False; hole=hole.astype(np.uint8)*255
LIGHT=np.array([227,233,235,255],np.uint8); DARK=np.array([69,77,66,255],np.uint8)
base=im.copy(); hb=hole>0
def in_plate(x,y):
    if not (165<=y<=280): return False
    xl=739+(y-175)*(759-739)/100.0; xr=888+(y-175)*(907-888)/100.0
    return xl<=x<=xr
for y in range(H):
    xs=np.nonzero(hb[y])[0]
    if not len(xs): continue
    # split into runs
    runs=np.split(xs,np.nonzero(np.diff(xs)>1)[0]+1)
    for r in runs:
        a,b=r[0],r[-1]
        for x in range(a,b+1):
            if in_plate(x,y): base[y,x]=DARK
            elif y>=328: base[y,x]=LIGHT
            else:
                src=a-1 if (x-a)<=(b-x) else b+1
                src=min(max(src,0),W-1)
                base[y,x]=im[y,src] if not in_plate(src,y) else LIGHT
Image.fromarray(base).save(OUT+'/logo-base.png')
json.dump({'w':W,'h':H,'arm':[int(x0),int(y0),int(x1-x0),int(y1-y0)],'pivot':PIVOT},open(OUT+'/logo-layers.json','w'))
print(x0,y0,x1-x0,y1-y0)
