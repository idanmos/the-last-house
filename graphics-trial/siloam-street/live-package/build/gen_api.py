import json,numpy as np
from live import bend
t=np.array(json.load(open('street.json'))['treads'])
def floor_at(s):
    s=np.asarray(s,float); i=np.clip(np.searchsorted(t[:,0],s,'right')-1,0,len(t)-1); a=t[i]; y=a[...,2]+(a[...,3]-a[...,2])*np.clip((s-a[...,0])/(a[...,1]-a[...,0]),0,1); return np.where(s<-2,636.,y)
