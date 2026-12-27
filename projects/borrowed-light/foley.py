"""Original Foley made from filtered wind, impacts, switch clicks, whirs and clockwork."""
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io.wavfile import write
rate=48000
sound=np.zeros((rate*180,2),dtype=np.float32)
rng=np.random.default_rng(424)
def put(at,x,vol,pan=0):
    i=round(rate*at)
    signal=x/(np.max(abs(x))+1e-7)*vol
    p=np.broadcast_to(pan,x.shape)
    sound[i:i+len(x),0]+=signal*np.sqrt(.5-.48*p)
    sound[i:i+len(x),1]+=signal*np.sqrt(.5+.48*p)
def noise(n,low,high):
    return sosfilt(butter(2,[low,high],btype='bandpass',output='sos',fs=rate),rng.normal(size=n))
def rush(at,dur,v,pan=1):
    t=np.arange(round(rate*dur))/rate
    put(at,(noise(len(t),60,540)+.45*noise(len(t),1050,2800))*np.sin(t*np.pi/dur)**2,v,pan*(t/dur*2-1))
def tap(at,v,base=90,pan=0):
    t=np.arange(round(rate*.19))/rate
    put(at,(np.sin(6.283*t*(base*1.4-1.9*base*t))+.7*noise(len(t),1300,6500))*np.exp(-t*42),v,pan)
def pop(at,v,base,pan=0):
    t=np.arange(round(rate*.245))/rate
    put(at,np.sin(6.283*t*(base+base*3.5*t))*np.exp(-t*28)*np.minimum(t*750,1),v,pan)
def click(at,v=.2,pan=.2):
    tap(at,v,740,pan);tap(at+.057,v*.54,417,pan)
for t in range(0,175,7):rush(t,4.9,.014 if t<98 else .021,.55)
for t,d,v in [(1,2.9,.13),(4,.98,.15),(11.66,2.3,.13),(16,3,.115),(45.4,3.8,.14),(50.45,1.6,.08),(62,.84,.12),(64,3.6,.1),(68,3.6,.22),(97,2.8,.16),(102,3,.06),(110,2.45,.12),(113.3,1.1,.15),(117,1.48,.14),(121.4,1.62,.13),(142.9,2.5,.27),(155,4.15,.1)]:
    rush(t,d,v)
for t in [5.16,13.72,71.7,113.93,123.87,144.07]:tap(t,.24,82)
for t in [9.2,50.66,53.24,61.97,62.44,62.71,74,151.8]:pop(t,.12,520)
for t in [31.4,40.83,162.4,166.83]:
    for i in range(3):click(t+i*.91,.1,-.25 if t in [40.83,166.83] else .22)
for t in [88.64,171.7,173.27,174.84]:
    for i in range(3):pop(t+i*.91,.045,1150)
for i in range(5):click(64.35+i*.68,.13,-.8+i*.4)
for i in range(13):tap(16+i*.25,.084,670)
for i in range(7):tap(20+i*.55,.07,109)
for i in range(6):click(78.23+i*.31,.063,-.3)
for i in range(36):tap(102.09+i*.218,.12+i*.001,105 if i%2 else 134)
for i in range(7):click(110+i*.4,.064)
for i in range(18):click(126+i,.145 if i<13 else .24)
for i in range(15):tap(143.93+i*.036,.07,470+i*14)
for i in range(7):pop(155.2+i*.48,.023,548+rng.uniform(0,500),rng.uniform(-.8,.8))
out=Path(__file__).resolve().parent/'audio'
out.mkdir(exist_ok=True)
write(out/'foley.wav',rate,(np.clip(sound,-1,1)*32766).astype(np.int16))

