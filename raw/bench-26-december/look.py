# what the wheel looks like on a phone, put together from the numbers in css/judean.css
from PIL import Image, ImageDraw, ImageFont
import glob,sys
O='/root/lh/v122/assets-changed/ui/'; f=[x for x in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True)]; F=next((x for x in f if 'DejaVuSans-Bold' in x or 'Hebrew' in x),f[0])
u=2; W=Image.new('RGB',(390*u,844*u),(60,54,46)); bg='/root/lh/h/sd_camel_1.jpg'; b=Image.open(bg).resize((1013*u,844*u)).crop((311*u,0,701*u,844*u)); W.paste(b); W=Image.blend(W,Image.new('RGB',W.size,(10,8,6)),.6); S=330*u; X=195*u-S//2; Y=int(.47*844*u)-S//2
def put(n,x,y,w,al=1):
    q=Image.open(O+n+'.webp').convert('RGBA'); q=q.resize((int(w),int(w*q.height/q.width)),Image.LANCZOS); W.paste(q,(int(x),int(y)),q)
put('mounts_w',X,Y,S); d=ImageDraw.Draw(W)
import numpy as np
q=Image.open(O+'mounts_l.webp').convert('RGBA').resize((S,S)).rotate(90); W.paste(q,(X,Y),q)
for k,n,l,t in [('eagle','רשנ',.5,.165),('horse','סוס',.83,.5),('donkey','רומח',.5,.835),('camel','למג',.17,.5)]:
    bw=.27*S; iw=.88*bw*(1.1 if k=='camel' else 1); h=iw*180/230-2*u+18*u; cx,cy=X+l*S,Y+t*S; put('an_'+k,cx-iw/2,cy-h/2,iw); ft=ImageFont.truetype(F,15*u); d=ImageDraw.Draw(W); d.text((cx,cy+h/2-9*u),n,font=ft,fill=(240,225,190),anchor='mm',stroke_width=2,stroke_fill=(0,0,0))
r=.165*S; d.ellipse([X+S/2-r,Y+S/2-r,X+S/2+r,Y+S/2+r],fill=(32,28,25),outline=(155,127,84),width=2*u); d.text((X+S/2,Y+S/2-8*u),'למג',font=ImageFont.truetype(F,17*u),fill=(240,225,190),anchor='mm')
W.save('/home/user/m.png')
