"""A little two-note marimba for gathering produce. Python standard library."""
import math, struct, wave
from pathlib import Path
rate=22050
with wave.open(str(Path(__file__).parent/'assets/resources/pick.wav'),'wb') as audio:
    audio.setparams((1,2,rate,0,'NONE',''))
    for i in range(rate//2):
        t=i/rate
        sample=sum(math.sin(2*math.pi*freq*(t-delay))*min(1,200*(t-delay))*math.exp(-12*(t-delay))
                   for freq,delay in [(523.25,0),(659.25,.11)] if t>=delay)
        audio.writeframesraw(struct.pack('<h',round(12400*sample)))
