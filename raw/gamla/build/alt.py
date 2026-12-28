from terrain import *
def f(q,full=False):
    E,N,a0,a1=q; s=np.linspace(0,ST[-1,0],292); a=np.radians(a0+(a1-a0)*s/290); e=E+np.concatenate([[0],np.cumsum(np.sin(a))[:-1]]); n=N-np.concatenate([[0],np.cumsum(np.cos(a))[:-1]]); h=dem(np.interp(ST[:,0],s,e),np.interp(ST[:,0],s,n)); r=h-ST[:,1]; return r if full else (r**2).mean()+((a0/60)**2+(a1/60)**2)*2
for E in (-120,-80,-40,0,40,80,120,160):
    g=lambda q:f([E,*q]); b=min((minimize(g,[N,a0,a0],method='Nelder-Mead',options=dict(maxiter=250)) for N in(20,100) for a0 in(5,35)),key=lambda r:r.fun); print(E,LO0+E/KX,b.x.round(1),round(b.fun,1),f([E,*b.x],True).round(0))
