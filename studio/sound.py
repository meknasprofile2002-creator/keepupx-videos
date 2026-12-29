# Sons fabriques par code : aucun instrument, aucune musique, aucun extrait copie.
import numpy as np,json,soundfile as sf
from scipy.signal import butter,sosfilt
SR=44100;R=np.random.default_rng(5);D=json.load(open('d.json'));N=int(D['end']*SR);M=np.zeros((N,2))
tt=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
nm=lambda x:x/abs(x).max()
def put(x,a,g=1,pan=0):
    i=int(round(a*SR));x=x[:max(0,N-i)];M[i:i+len(x),0]+=x*g*(1-max(0,pan));M[i:i+len(x),1]+=x*g*(1+min(0,pan))
def clap(): # mains
    x=tt(.16);n=R.standard_normal(len(x));e=np.exp(-x*38)+sum(.6*np.exp(-np.maximum(0,x-d)*160)*(x>=d) for d in(.006,.013));return nm(bp(n*e,700*R.uniform(.9,1.1),3200))
def snap(): x=tt(.09);return nm(bp(R.standard_normal(len(x))*np.exp(-x*75),1700,5200))
def wood(f): x=tt(.12);f*=R.uniform(.98,1.02);return nm((np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*2.7*x)*np.exp(-x*50))*np.exp(-x*48)+.4*bp(R.standard_normal(len(x))*np.exp(-x*150),500,4000))
def drop(f): x=tt(.16);p=2*np.pi*np.cumsum(f*(1+1.1*x/.16))/SR;return nm(np.sin(p)*np.exp(-x*26)*np.minimum(1,x*1500)+.25*bp(R.standard_normal(len(x))*np.exp(-x*200),1500,6000))
def stomp(): x=tt(.14);return nm(bp(R.standard_normal(len(x))*np.exp(-x*32),60,260))
def blip(f0,f1,d=.09): x=tt(d);p=np.cumsum(np.interp(x,[0,d],[f0,f1]))/SR;return np.where(p%1<.5,1,-1)*np.exp(-x*32)*np.minimum(1,(d-x)*200)
def whoosh(d,up=1): x=tt(d);n=R.standard_normal(len(x));lo=bp(n,250,1200);hi=bp(n,1800,8000);m=x/d if up else 1-x/d;return nm(lo*(1-m)+hi*m*1.3)*(m**1.7)
def boom(): x=tt(.5);return np.sin(2*np.pi*(42*x+3.2*(1-np.exp(-x*24))))*np.exp(-x*8)
def heart(): x=tt(.32);f=lambda y:np.sin(2*np.pi*(52*y+1.1*(1-np.exp(-y*30))))*np.exp(-y*20)*(y>=0);return f(x)+.7*f(x-.15)
def crack(): x=tt(.14);return nm(bp(np.repeat(R.standard_normal(len(x)//12+1),12)[:len(x)],400,6000))*(1-x/.14)
if D['game']=='rhythm':

    put(boom(),0,.9);put(clap(),0,.45);put(crack(),0,.16)
    put(whoosh(.4),1.7,.15);put(clap(),2.1,.25)
    # percussions du corps, de plus en plus denses
    for q,r in enumerate(D['rounds']):
        b=r['b'];n=round((r['end']-r['start'])/b)
        for i in range(n):
            a=r['start']+i*b;g=[.40,.48,.56][q];put(stomp(),a,g)
            if i%2: put(clap(),a,[.12,.17,.22][q])
            put(snap(),a+b/2,[.05,.09,.13][q],.4*(-1)**i)
            if q==2:
                for z in(.25,.75): put(snap(),a+z*b,.035+.05*i/n,-.4)
                if i%2==0: put(heart(),a,.22+.25*i/n)
        for a,ls in r['notes']:
            for l in ls:
                eye_=r['kind'][l] in('brow','sh');pan=-.5+l/(len(r['kind'])-1);put(drop(760) if eye_ else wood(660),a,.5/len(ls)**.45,pan)
                put(blip(*((620,1240) if eye_ else (440,880)),.08),a,(.13+.05*q)/len(ls)**.5,pan)
            if q==2 and len(ls)>1: put(boom(),a,.28)
        z=r['notes'][-1][0]
        for j,f in enumerate((700,1050,1400)): put(blip(f,f*1.02,.10),z+.10+j*.07,.13)   # niveau reussi
        put(whoosh(.4),r['end']-.4,.25+.06*q);put(crack(),r['end'],.13);put(boom(),r['end'],.6)
    put(whoosh(2.6),D['out']-2.7,.16)
    o=D['out']
    for i in range(150): u=R.beta(1.2,2.4)*2.3;put(clap(),o+.05+u,.075*(1-u/2.6)*R.uniform(.5,1),R.uniform(-.8,.8))
    for a in(o+.35,o+.8,o+1.4): put(boom(),a,.4);put(blip(380,900),a,.13);put(clap(),a,.25)
    for i in range(3): put(heart(),o+1.6+i*.4,.4)
    put(whoosh(.45),D['end']-.45,.3)
elif D['game']=='beat':
    put(boom(),0,.7);put(clap(),0,.4)
    for q,l in enumerate(D['lv']):
        for k in range(round((l['e']-l['s'])/l['b'])):
            a=l['s']+k*l['b'];j=k-round((l['p']-l['s'])/l['b']);put(stomp(),a,.5);put(snap(),a+l['b']/2,.08+.03*q)
            if j<0: put(snap(),a,.35);continue
            put(clap(),a,.22+.05*(j%4==3));put(wood((420,620,860)[l['c'][j]]),a,.42,-.4+.27*(j%4))
        if q: put(whoosh(.3),l['s']-.3,.2);put(crack(),l['s'],.12);put(boom(),l['s'],.5)
    o=D['out'];put(boom(),o,.7)
    for i in range(110): u=R.beta(1.2,2.4)*1.9;put(clap(),o+.05+u,.07*(1-u/2.2)*R.uniform(.5,1),R.uniform(-.8,.8))
    put(whoosh(.45),D['end']-.45,.3)
else:
    put(boom(),0,.8);put(clap(),0,.45);put(whoosh(.4),.5,.25)
    def step(a,g=.4): put(wood(700),a,g);put(clap(),a,g*.3)
    if D['game']=='count':
        for a in np.arange(.2,.85,.2): put(wood(660),a,.16,R.uniform(-.5,.5))
        for q,l in enumerate(D['lv']):
            put(boom(),l['s'],.55);put(whoosh(.35),l['s']-.35,.25);end=l['rev'] or l['e'];a=l['s'];i=0
            while a<end-.05:
                left=(end-a)/(end-l['s']);put(snap() if i%2 else wood(520),a,.24+.2*(1-left));put(stomp(),a,.35)if i%2==0 else None;a+=.5 if left>.45 else .25;i+=1
            if D.get('pop') and l['rev']:
                for x in l['pop']: put(wood(880),x[0],.3)
            if l['rev']:
                for k in range(l['n']): put(wood(760),l['rev']+(k+1)*.05,.2)
                put(clap(),l['rev'],.5);put(boom(),l['rev'],.4)
            else: put(boom(),end,.8);put(crack(),end,.2)
    else:
        for i in range(3): step(i*.27,.25)
        for l in D['lv']:
            put(boom(),l['s'],.5);put(whoosh(.3),l['s']-.3,.2)
            for a in l['watch']: step(a,.6)
            put(snap(),l['turn0'],.4)
            for a in l['turn']: put(snap(),a,.35);put(stomp(),a,.5)
            for j in range(len(l['code'])): put(wood(760),l['rev']+j*.06,.3)
            put(clap(),l['rev'],.5)
    o=D['out']
    for i in range(120): u=R.beta(1.2,2.4)*2.2;put(clap(),o+.05+u,.07*(1-u/2.5)*R.uniform(.5,1),R.uniform(-.8,.8))
    put(boom(),o+.3,.4);put(clap(),o+.8,.3);put(whoosh(.45),D['end']-.45,.3)
M=np.tanh(M*1.2);k=int(.004*SR);M[-k:]*=np.linspace(1,0,k)[:,None];sf.write('m.wav',M,SR)
