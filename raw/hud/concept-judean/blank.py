import numpy as np, cv2
from PIL import Image, ImageDraw
O='ga/'
def blank(name, rects, k=25, t=28, dil=3, rad=5, out=None):
    p=O+name+'.png'; im=Image.open(p); alpha=im.split()[-1] if im.mode=='RGBA' else None
    a=np.array(im.convert('RGB')); h,w=a.shape[:2]; g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    med=cv2.medianBlur(g,k|1); dev=cv2.absdiff(g,med)
    m=np.zeros((h,w),np.uint8)
    for x0,y0,x1,y1 in rects:
        X0,Y0,X1,Y1=int(x0*w),int(y0*h),int(x1*w),int(y1*h)
        m[Y0:Y1,X0:X1]=(dev[Y0:Y1,X0:X1]>t).astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((dil,dil),np.uint8),iterations=2)
    r=cv2.inpaint(a,m,rad,cv2.INPAINT_TELEA)
    r=cv2.bilateralFilter(r,5,20,5) if False else r
    o=Image.fromarray(r)
    if alpha: o.putalpha(alpha)
    o.save(O+(out or name+'_b')+'.png')
blank('card',[(.05,.06,.95,.58)],k=31,t=22)
blank('btn_blue',[(.15,.18,.85,.82)],k=41,t=20); blank('btn_gold',[(.15,.18,.85,.82)],k=41,t=20)
blank('dlg',[(.44,.015,.56,.13),(.04,.17,.96,.33),(.24,.37,.86,.49),(.2,.55,.86,.67),(.2,.73,.86,.85)],k=31,t=24)
blank('menu',[(.2,.17,.8,.29),(.12,.315,.88,.378),(.12,.42,.88,.482),(.12,.522,.88,.585),(.12,.626,.88,.69),(.08,.73,.92,.795)],k=41,t=18)
blank('plaque',[(.07,.12,.93,.9)],k=41,t=22)
blank('tabbar',[(.015,.5,.985,.92)],k=31,t=24)
blank('toast',[(.18,.15,.97,.85)],k=41,t=22); blank('skip',[(.12,.12,.88,.88)],k=41,t=20)
blank('m_close',[(.12,.6,.88,.86)],k=31,t=22)
# masks for bars, minimap, wheel
def bar(name):
    im=Image.open(O+name+'.png').convert('RGBA'); w,h=im.size; m=Image.new('L',(w,h),0); d=ImageDraw.Draw(m)
    d.ellipse((0,0,h,h),fill=255); d.polygon([(h*.6,h*.2),(w-h*.45,h*.2),(w-2,h*.5),(w-h*.45,h*.8),(h*.6,h*.8)],fill=255)
    im.putalpha(m); im.transpose(Image.FLIP_LEFT_RIGHT).save(O+name+'_m.png')
for b in ['bar_hp','bar_st','bar_fo']: bar(b)
im=Image.open(O+'minimap.png').convert('RGBA'); w,h=im.size; m=Image.new('L',(w,h),0); ImageDraw.Draw(m).ellipse((4,4,w-4,h-4),fill=255); im.putalpha(m); im.save(O+'minimap_m.png')
im=Image.open(O+'wheel.png').convert('RGBA'); w,h=im.size; m=Image.new('L',(w,h),0); d=ImageDraw.Draw(m); d.ellipse((3,3,w-3,h-3),fill=255); d.ellipse((w*.315,h*.315,w*.685,h*.685),fill=0); im.putalpha(m); im.save(O+'wheel_m.png')
print('ok')
