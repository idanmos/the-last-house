"""Original score for The Last House. Python, NumPy, SciPy and FFmpeg.
Run from the repository root. Acoustic models only, no external samples.
"""
import numpy as np
from scipy import signal
from scipy.io import wavfile
from subprocess import run
from pathlib import Path
R=32000
beat=1/3                    # one eighth in a slow six-eight
bar=6*beat
bars=48
T=bar*bars
rng=np.random.default_rng(1066)
rr=rng.uniform
sin=np.sin
exp=np.exp
tau=np.pi*2
def tvec(sec):return np.arange(round(sec*R))/R
def norm(s):return s/(max(abs(s.max()),abs(s.min()))+.0000001)
def noise(t,f1,f2):
    w=signal.sosfilt(signal.butter(2,[f1,f2],fs=R,btype='bandpass',output='sos'),rng.normal(size=t.size))
    return w/np.std(w)
def rise(t,k):return 1-exp(-k*np.maximum(0,t))
def place(track,at,wav,pan=0):
    i=round(at*R)%track.shape[0]
    n=min(wav.size,track.shape[0]-i)
    L=np.sqrt(.5-.5*pan)
    P=np.sqrt(.5+.5*pan)
    for k,g in enumerate([L,P]):
        track[i:i+n,k]+=g*wav[:n]
        if n<wav.size:track[:wav.size-n,k]+=g*wav[n:]
def convolve_stone(track,length,decay,level):
    t=tvec(length)
    for c in range(2):
        ir=noise(t,130,4700)*exp(-t*decay)*rise(t-.018,50)
        ir/=np.linalg.norm(ir)
        for ms,amount in [(23,.28),(43,.31),(74,.25),(98,.19),(147,.12)]:
            ir[round((ms+rr(-6,6))*R/1000)]+=amount
        sound=signal.fftconvolve(track[:,c]+.38*track[:,1-c],ir)
        sound[:ir.size-1]+=sound[track.shape[0]:]
        track[:,c]+=level*sound[:track.shape[0]]
def write(s,name,level=.8):
    data=np.round(norm(s)*32767*level).astype('<i2')
    if name.endswith('wav'):wavfile.write('dist/'+name,R,data)
    else:
        run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(R),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','144k','dist/'+name],input=data.tobytes(),check=True)
def freq(n):return 440*2**((n-69)/12)
# Two courses, sympathetic resonance, pluck position and soundboard modes.
def lyre(n,low=False):
    f=freq(n)*rr(.997,1.003)
    t=tvec(3.75 if low else 2.8)
    y=np.zeros_like(t)
    pt=rr(.14,.31)
    for i in range(1,19 if low else 14):
        z=f*i*(1+i*i*.000021)
        if z>11000:break
        a=np.sin(pt*np.pi*i)/(i**1.22)
        w=tau*t*z
        e=exp(-t*((1.12 if low else 1.57)+.43*i+.013*i**2))
        y+=a*e*(.75*sin(w+.38)+.31*sin(w*1.0021+.095))
    for mode in [128,218,363,507]:
        y+=rr(.022,.068)*sin(mode*t*tau)*exp(-t*35)
    y+=.031*noise(t,720,5400)*exp(-t*99)
    return norm(y*rise(t,405)*rise(t[-1]-t,25))
def reed(n,duration,orn):
    t=tvec(duration+.23)
    f=freq(n)*rr(.998,1.002)
    e=rise(t,17)*rise(duration+.19-t,14)*exp(-t*.18)
    wobble=sin(t*tau*rr(4.5,5.7)+.57*sin(t*5))*rise(t-.145,4.8)
    air=noise(t,540,3500)
    b=1+.0043*wobble-.026*exp(-t*25)+.00098*noise(t,6,24)
    if orn:b+=.104*exp(-((t-.091)**2)/.00069)
    p=np.cumsum(b)*tau*f/R
    w=(sin(p)+.256*sin(2*p+.87)+.115*sin(3*p-.5)+.063*sin(4*p)+.023*sin(5*p))
    w+=air*(.028+.11*exp(-t*17))+.021*noise(t,2350,7350)
    return norm(w*e*(.91+.082*wobble+.064*sin(t*9+.7)))
def drum(rim=False):
    t=tvec(.71);w=np.zeros_like(t)
    for i,(ratio,dec) in enumerate([(1,9),(1.514,14),(2.04,22),(2.88,26),(3.31,31)]):
        w+=sin(tau*ratio*((177 if rim else 92)*t+.47*rise(t,60))+.34*i)*exp(-dec*t)/(1+.5*i)
    w+=noise(t,470,4800)*exp(-t*79)*(.7 if rim else .26)
    return norm(w*rise(t,1030)*rise(t[-1]-t,90))
music=np.zeros((round(T*R),2))
# D, C, G, A, Bb, F support a composed melody with call and response.
chords={0:[38,45,50,53,57,62],1:[36,43,48,52,55,60],2:[43,50,55,58,62,65],
 3:[33,40,45,52,55,57],4:[34,41,46,53,58,62],5:[41,48,53,57,60,65],6:[38,45,50,55,57,62]}
changes=[
 [0,0,1,6,4,2,3,0],[0,5,1,2,4,1,3,0],
 [2,0,4,5,1,2,3,0],[4,1,2,0,4,2,3,6],
 [0,5,1,2,4,1,3,0],[6,1,2,0,4,3,6,0]]
melody=[
 [[(69,2.2),(67,1),(65,2)],[(64,1),(62,4)],[(64,2),(67,2),(64,1)],[(62,4)],[],[(62,2),(65,1),(67,2)],[(64,3),(62,1),(60,1)],[(62,4)]],
 [[(62,1.5),(65,1.5),(69,2)],[(72,2),(69,3)],[(67,1),(64,1),(60,3)],[(62,1.5),(67,3)],[(70,1),(69,1),(65,3)],[(67,2),(64,2)],[(64,1),(65,1),(64,1),(60,2)],[(62,5)]],
 [[],[],[(65,2),(62,1),(65,2)],[(69,4)],[(72,2.5),(67,1),(64,2)],[(62,2),(67,3)],[(69,1),(67,1),(64,2)],[(62,4)]],
 [[(65,1),(69,1),(70,3)],[(72,3),(76,1),(72,1)],[(74,2),(70,2),(67,1)],[(69,5)],[(65,2),(62,2)],[(67,3),(65,2)],[(64,2),(60,2)],[(62,5)]],
 [[(69,2),(67,1),(65,2)],[(64,1),(65,1),(69,3)],[(72,2),(67,3)],[(70,1),(69,1),(67,2)],[(65,1),(62,1),(58,3)],[(60,2),(64,2)],[(64,1),(65,1),(67,1),(64,2)],[(62,4)]],
 [[(62,1),(65,2),(69,2)],[(67,1),(64,3)],[(62,2),(67,3)],[(65,3),(64,1)],[(62,2),(58,3)],[(60,2),(64,3)],[(62,4)],[]]]
for block,progression in enumerate(changes):
    for j,code in enumerate(progression):
        measure=block*8+j;at=measure*bar
        c=chords[code]
        rb=[(0,0,.46),(1,1,.21),(2,3,.28),(3,2,.38),(4,4,.18),(5,1,.17)]
        if j%2:rb=[(0,0,.42),(1,3,.25),(1.5,4,.17),(2,5,.22),(3,1,.33),(5,3,.18)]
        if block==0 and j<4 or j==7 or block==5:rb=rb[::2]+[(.06,1,.17)]
        for b,i,a in rb:
            place(music,at+beat*b+rr(0,.024),a*rr(.87,1.03)*lyre(c[i],i<2),-.23+.23*(i%3))
        line=melody[block][j];t=at+.038
        for k,(n,d) in enumerate(line):
            if block==0 or block==2 and j<5 or block==5 and j>2:
                place(music,t,lyre(n)*.36,.4)
                if d>=3:place(music,t+.49,lyre(n-12)*.19,-.32)
            else:
                place(music,t,reed(n,beat*d*.93,(measure+k)%6==0)*rr(.18,.246),.17)
                if d>=2.5:place(music,t+.59,lyre(n-12)*.19,-.43)
            t+=beat*d
        if block in (1,2,3,4) and j!=7:
            for b in [0,2.5,4] if j%2 else [0,3,5]:
                place(music,at+b*beat,drum(b!=0)*(.164 if b==0 else .069),-.14)
convolve_stone(music,2.18,2.91,.23)
write(np.tanh(music*1.16),'ascent.mp3',.88)
drums=np.zeros((round(bar*4*R),2))
for j in range(4):
    for d,fac in [(0,.78),(1.5,.3),(2,.47),(3,.63),(4,.29),(5,.47)]+([(5.5,.35)] if j==3 else []):
        place(drums,j*bar+d*beat,fac*drum(fac<.6),rr(-.22,.22))
convolve_stone(drums,.75,7,.14)
write(drums,'pulse.mp3',.77)
# Fixed half-second cells containing physical contact transients with independent
# heel, toe and grit. Six surfaces, two contact types and four variants.
def impact(hoof,surface,variant):
    t=tvec(.5)
    def strike(start,base,modes,amount,decay):
        a=np.maximum(t-start,0);q=rise(a,1250)
        w=sum(level*sin(tau*base*mult*(a+.0023*rise(a,125)))*exp(-a*decay*rate) for mult,level,rate in modes)
        return amount*q*w
    stone=surface in [0,4];bare=surface==4;water=surface==3;grass=surface==2
    dent=rr(.89,1.09)
    y=strike(.002,dent*(92 if hoof else 75),[(1,.86,1),(1.48,.37,1.31),(2.4,.21,2)],.75 if hoof else .47,25)
    def grain(s,f1,f2,amp,dec):
        a=np.maximum(t-s,0)
        return amp*rise(a,900)*exp(-a*dec)*noise(t,f1,f2)
    y+=grain(.002,92,530,.22,32)
    if hoof:
        modes=[(1,1,1),(1.57,.69,1.63),(2.15,.41,1.34),(3.66,.35,1.94),(5.1,.24,2.26)]
        for pos,f,amp in [(.002,394,.7),(.013+.002*variant,618,.44)]:
            y+=strike(pos,dent*f,modes,amp if stone else .44*amp,56 if stone else 89)
        y+=grain(.005,1200,6400,.26 if stone else .09,105)
    else:
        toe=.052+.007*variant
        y+=grain(toe,200,970,.17 if bare else .21,32)
        y+=grain(toe+.012,850,4010,.039 if bare else .077,37)
        if stone and not bare:y+=strike(.009,310*dent,[(1,1,1),(2.7,.25,2)],.17,52)
    if water:
        y+=grain(.011,350,3200,.51,14)+grain(.055,1200,6300,.31,14)
        for i in range(26):
            start=rr(.016,.304);f=rr(503,2830);a=np.maximum(0,t-start)
            y+=.15*sin(tau*f*(a+2.78*a*a))*exp(-a*79)*rise(a,1290)
    elif not stone:
        y+=grain(.014,650,4400,.14 if grass else .095,20)
        for i in range(17 if grass else 10):y+=grain(rr(.01,.16),1000,rr(2310,7500),rr(.025,.08),rr(61,202))
    else:y+=.081*np.roll(y,1221)+.059*np.roll(y,2064)
    return norm(np.tanh(y*.99))*rise(.494-t,69)
write(np.concatenate([impact(hoof,s,j) for hoof in (0,1) for s in range(5) for j in range(4)]),'steps.wav',.85)
