from terrain import *
def f(q,full=False):
    E,N,a0,a1,b=q; s=np.linspace(0,290.5,292); t=s/290.5; a=np.radians(a0+(a1-a0)*t+b*4*t*(1-t)); e=E+np.concatenate([[0],np.cumsum(np.sin(a))[:-1]]); n=N-np.concatenate([[0],np.cumsum(np.cos(a))[:-1]]); h=dem(np.interp(ST[:,0],s,e),np.interp(ST[:,0],s,n)); r=h-ST[:,1]
    m=45; c=(e[m]-np.cos(a[m])*15,n[m]-np.sin(a[m])*15); d=np.hypot(c[0]-3,c[1]-80)
    return (r,e,n,d) if full else (r**2).mean()+(d/18)**2+((a0-a1)/40)**2+(b/30)**2
b=min((minimize(f,[E,N,a0,a0,0],method='Nelder-Mead',options=dict(maxiter=900)) for E in(-30,20,60) for N in(80,130) for a0 in(10,45)),key=lambda r:r.fun); r,e,n,d=f(b.x,True); print(b.x.round(1),b.fun,r.round(1),d); np.save('wall.npy',np.stack([e,n],1))
