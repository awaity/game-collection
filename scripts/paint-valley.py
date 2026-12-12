"""Original scenery. Run with Pillow, numpy and scipy; no network or reference images."""
from math import sin, cos, pi, hypot
from pathlib import Path
from random import Random
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image, ImageDraw, ImageColor

out = Path(__file__).resolve().parents[1] / 'apps/portal/public/wash'
out.mkdir(exist_ok=True)
rng = Random(362)
rand, pick = rng.uniform, rng.choice
W,H = 2400,760
art = Image.new('RGB',(W,H),'#c3dde1')
d = ImageDraw.Draw(art,'RGBA')
def tint(col,delta):
    return tuple(max(0,min(255,int(c+delta))) for c in ImageColor.getrgb(col))
def stroke(points,col,n=2):
    d.line(points,col,n,joint='curve')
def oval(x,y,a,b,col):
    d.ellipse((x-a,y-b,x+a,y+b),col)
def wash(points,col,edge=None):
    d.polygon(points,col)
    if edge: stroke(points+[points[0]],edge)
def cloud(x,y,w):
    for k in range(18):
        u=rand(-1,1); a=rand(.08,.26)*w
        v=y-(1-u*u)*w*rand(.04,.20)
        for j in range(6):
            oval(x+u*w+rand(-a,a)*.7,v+rand(-a,a)*.36,a*.7,a*.58,'#fffdf0bc')
    for k in range(30):
        oval(x+rand(-w,w),y+rand(-14,8),rand(15,82),rand(1,8),'#fffbedaa')
def grove(x,y,size,cols):
    for k in range(70):
        a=rand(0,2*pi); r=rand(0,.89)*size
        dx,dy=cos(a)*r,sin(a)*r*.88
        px,py=x+dx,y+dy
        col=cols[0 if dy-dx*.42>4 else 1]
        oval(px,py,rand(.15,.32)*size,rand(.15,.27)*size,tint(col,rand(-9,10)))
    for k in range(int(size*3)):
        a=rand(0,2*pi);r=rand(0,1.06)*size
        px=x+cos(a)*r; py=y+sin(a)*r*.89
        col=pick(cols[1:]) if py-y < (px-x)*.45 else pick(cols[:2])
        oval(px,py,rand(1,5),rand(1,4),tint(col,rand(-7,12)))

for y in range(H):
    f=min(1,y/430)
    stroke([(0,y),(W,y)],tuple(int(a+(b-a)*f) for a,b in zip((153,201,218),(255,248,215))))
for x,y,w in [(110,230,360),(510,155,158),(1370,253,168),(2250,206,377),(1600,103,112),(200,20,160)]:cloud(x,y,w)
for x,y,s in [(1260,158,1),(1299,135,.59),(1213,154,.68),(662,211,.56),(705,191,.43)]:
    stroke([(x-19*s,y-6*s),(x-7*s,y-5*s),(x,y),(x+10*s,y-11*s),(x+18*s,y-14*s)],'#536e74',3)
def ridge(level,x):
    return [342+43*sin(x*.0063+1)+32*sin(x*.013)+18*sin(x*.024),410+64*sin(x*.005+3)+37*sin(x*.009),489+43*sin(x*.006)+40*sin(x*.003),561+56*sin(x*.004-2)+21*sin(x*.009),628+41*sin(x*.0037+4)][level]
for i,col in enumerate(['#a7c3c2','#83aba8','#85aa8d','#aec578','#a7b967']):
    points=[(x,ridge(i,x)+rand(-3,3)) for x in range(-8,W+10,4)]
    wash(points+[(W,H),(0,H)],col)
    if i<3:
        for x,y in points:
            a=rand(3,18)*(.55+i*.34);oval(x,y,a,a*rand(.8,1.5),tint(col,rand(-6,7)))
            stroke([(x,y+8),(x-35,y+62)],'#698e880f',int(rand(4,34)))
    if i==2:
        for x in range(450,1650,18):
            y=ridge(3,x)+rand(-12,15); w=rand(12,32)
            d.rectangle((x,y-11,x+w,y+5),'#ece5c5');wash([(x-3,y-11),(x+7,y-18),(x+w,y-18),(x+w+4,y-11)],pick(['#b88763','#7a8983','#a87259']))
            stroke([(x+7,y-8),(x+7,y-2)],'#6a817b',3)
    if i>=3:
        for j in range(19):
            x=rand(-200,W); y=ridge(i,x)+rand(12,90)
            wash([(x,y),(x+165,y-15),(x+320,y+5),(x+153,y+rand(21,60))],pick(['#f9d78472','#f1eca769','#648b7249']))
        for j in range(3500):
            x=rand(0,W);y=ridge(i,x)+rand(0,166)
            stroke([(x,y),(x+rand(1,9),y-2)],pick(['#fcebb55c','#66865140']),2)

def cottage(x,y,s):
    def part(points,col):wash([(x+u*s,y+v*s) for u,v in points],col,'#716349')
    part([(-66,0),(-66,-72),(-19,-125),(16,-72),(16,0)],'#ffefc8')
    part([(16,0),(16,-72),(101,-76),(101,-9)],'#e4bd8d')
    part([(38,-99),(38,-146),(53,-146),(53,-99)],'#d5a47e')
    part([(-82,-66),(-25,-134),(64,-135),(118,-71),(15,-70),(-25,-121),(-73,-64)],'#b65c40')
    stroke([(x-23*s,y-132*s),(x+62*s,y-133*s)],'#efb875',5)
    for j in range(25):
        a=rand(0,83);b=rand(0,48)
        stroke([(x+(a+b-22)*s,y+(-129+b)*s),(x+(a+b-10)*s,y+(-129+b)*s)],'#f8b07566',3)
    for a in [-48,35,70]:
        part([(a,-48),(a+17,-48),(a+17,-25),(a,-25)],'#496662')
        stroke([(x+(a+8)*s,y-48*s),(x+(a+8)*s,y-26*s)],'#e8cb90',2)
    part([(-18,-48),(0,-48),(0,0),(-18,0)],'#816145')
    oval(x-24*s,y-88*s,10*s,11*s,'#496662')
greens=['#466e56','#789851','#aabd57']
for i in range(28):
    x=rand(1610,2240);grove(x,ridge(3,x)+rand(-10,44),rand(13,54),greens)
for x,y,s in [(1780,524,.56),(1600,571,.44),(1975,515,.86)]: cottage(x,y,s)
# Weathered white windmill with four cloth sails
wash([(1760,542),(1789,346),(1854,345),(1885,540)],'#fff0cd','#785944')
wash([(1842,345),(1854,345),(1885,540),(1844,540)],'#d3b893')
wash([(1772,354),(1790,320),(1822,301),(1852,318),(1870,356)],'#b45839','#795444')
for y in [397,450,507]:
    oval(1810,y,9,12,'#57716a');d.rectangle((1801,y,1819,y+14),'#57716a')
for j in range(4):
    a=j*pi/2+.54
    def arm(u,v):return (1820+u*cos(a)-v*sin(a),345+u*sin(a)+v*cos(a))
    stroke([arm(0,0),arm(145,0)],'#775844',6)
    wash([arm(31,0),arm(42,18),arm(140,29),arm(143,0)],'#fffae7','#936649')
    for u in range(48,142,14):stroke([arm(u,0),arm(u,13+u*.105)],'#ac8059')
oval(1820,345,13,13,'#7d5843');oval(1822,342,7,7,'#d6aa72')
wash([(1820,529),(1844,529),(1690,576),(1820,602),(1870,630),(1680,710),(1530,H),(1300,H),(1740,630),(1617,575)],'#e8cd8e')
for x in range(0,W,42):
    if 1530<x<2010:continue
    y=ridge(4,x)+rand(14,32)
    stroke([(x,y-52),(x+1,y)],'#957552',6)
    stroke([(x,y-42),(x-42,ridge(4,x-42)-15)],'#957552',4)
for side in [0,1]:
    x=75+side*2230
    for j in range(9):
        u=x+rand(-270,270); size=rand(52,131); y=rand(425,540)
        stroke([(u+4,y+134),(u,y)],'#765e49',int(size*.17));grove(u,y-size*.52,size,greens)
    for j in range(24):grove(x+rand(-448,448),rand(626,789),rand(42,112),['#365e50','#668c52','#99b451'])
for j in range(2700):
    x=rand(0,W); y=rand(max(585,ridge(4,x)),H+34)
    if abs(x-1480)<220 and y<680:continue
    h=rand(5,25);a=rand(-10,18)
    stroke([(x,y),(x+a,y-h)],pick(['#88a857','#c7ce68','#779849','#dae384']),int(rand(1,4)))
    if j%4==0:
        r=rand(2,6);oval(x+a,y-h,r,r*.84,pick(['#fdedac','#eea551','#fffbea','#fffbea','#da7146']))
        oval(x+a,y-h,1.5,1.5,'#dbc060')
# A small wandering airship, kept on a separate transparent layer.
sky=art
art=Image.new('RGBA',(420,270));d=ImageDraw.Draw(art)
edge='#704c39'
for a,b in [(152,203),(296,240)]:stroke([(a,121),(b,209)],edge,5)
oval(209,112,164,80,edge);oval(209,112,160,76,'#e2af6c')
for i,clr in enumerate(['#f9e7b9','#ce6441','#f9e7b9','#cd6547','#f9e7b9']):
    pts=[(210+158*cos(a*pi/40),111+75*sin(a*pi/40)*k) for k in [1-i*.4,1-(i+1)*.4] for a in (range(41) if k==1-i*.4 else range(40,-1,-1))];wash(pts,clr)
for x in (93,164,267,333):
    h=75*(1-((x-210)/158)**2)**.5
    stroke([(x,110-h),(x+(x-210)*.19,112),(x,110+h)],'#765451a0',3)
wash([(313,91),(378,54),(390,60),(366,107),(407,133),(404,143),(327,126)],'#c76042',edge)
wash([(178,199),(266,198),(251,228),(209,231),(181,222)],'#b46841',edge)
stroke([(173,198),(265,196)],edge,6)
for x in [200,217,234,251]: oval(x,211,5,6,'#f7de8c')
oval(170,203,4,26,'#856649')
art.thumbnail((260,180),Image.Resampling.LANCZOS);art.save(out/'airship.webp',quality=93)
def granulate(img):
    gen=np.random.default_rng(17); h,w=img.height,img.width
    def noise(n):
        return np.asarray(Image.fromarray(gen.standard_normal((h//n,w//n)).astype('f')).resize((w,h),Image.Resampling.BICUBIC))
    y,x=np.indices((h,w),dtype='f');x+=noise(13)*1.7+noise(3)*.77;y+=noise(16)*1.6+noise(3)*.86
    paper=noise(1)*4.5+noise(4)*2+noise(27)*3+noise(87)*3
    rgb=np.asarray(img).astype('f')
    for c in range(3):
        channel=map_coordinates(rgb[:,:,c],[y,x],order=1,mode='nearest')
        rgb[:,:,c]=channel*.75+gaussian_filter(channel,2)*.25+paper
    return Image.fromarray(np.clip(rgb,0,255).astype('uint8'))
granulate(sky).save(out/'valley.webp',quality=90)
paper=Image.new('RGB',(320,320),'#f8f5e9')
Image.blend(paper,granulate(paper),.44).save(out/'paper.webp',quality=92)
