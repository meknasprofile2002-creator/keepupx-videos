#!/usr/bin/env python3
"""Cree une video KeepUpX verifiee.  python3 studio/create.py spec.json dossier_de_travail sortie.mp4   (voir README.md)"""
import json,os,sys,random,re,subprocess as sp
import numpy as np
H=os.path.dirname(os.path.abspath(__file__));S=json.load(open(sys.argv[1]));W=os.path.abspath(sys.argv[2]);O=os.path.abspath(sys.argv[3]);os.makedirs(W+'/shots',exist_ok=True)
KIND=dict(hand=('CLOSE HANDS','CLOSE',2),thumb=('THUMBS UP','UP',2),finger=('3 FINGERS','TAP',3),sh=('SHOULDERS UP','UP',2),brow=('RAISE BROWS','UP',2),snap=('SNAP FINGERS','SNAP',2),mix=('NO MIX-UPS!','GO',2))
g=S['game'];seed=int(S['seed']);R=random.Random(seed);D=dict(game=g,seed=seed,n=seed,theme=S.get('theme',seed%4),sc=S.get('scene','bed'),rounds=[],hook=['',''])
if g=='rhythm':
    k=S['kind'];ti,vb,L=KIND[k];D.update(hook=S['hook'],only=S['only'],vb=vb)
    ok=lambda s,m:len(s)<=m and re.fullmatch(r"[A-Z0-9 !?.,'+:/-]+",s)
    assert len(D['hook'])==2 and all(ok(s,10) for s in D['hook']),'hook : 2 lignes, MAJUSCULES, 10 caracteres max'
    assert ok(D['only'],20),'only : MAJUSCULES, 20 caracteres max'
    E1=['0...1...','0.1.0...','1.0.1...','0...0.1.','1...1.0.'];E2=['0.1.0.1.','b...0.1.','0.1.b...','1.1.0.0.','1.0.b...'];E3=['0.1.b.b.','0.1.0.1.','b.0.b.1.','0.0.1.1.','1.0.1.b.','010...b.','101...b.']
    P=['..'+R.choice(E1)+R.choice('01')+'.b.','....'+R.choice(E2)+'0.1.b.b.','....'+''.join(R.sample(E3,2))+'0.1.b.b.']
    for i,(s,e,p) in enumerate(zip((0,5,11),(5,11,18.5),P)):
        b=(e-s)/(len(p)/2);no=[];pr=-1
        for j,c in enumerate(p):
            if c=='.':continue
            if k=='mix' and c=='b': c=R.choice('01')
            t=s+j/2*b;ls=list(range(L)) if c=='b' or k=='brow' else [int(c)] if L==2 else [R.choice([x for x in range(3) if x!=pr])]
            if k=='brow' and no and t-no[-1][0]<.5: continue
            pr=ls[0];no.append([round(t,4),ls])
        D['rounds'].append(dict(start=s,end=e,b=b,lv=['EASY','MEDIUM','HARD'][i],title=ti,sub=['WHEN A STAR LANDS','A LITTLE FASTER','LAST LEVEL!'][i],kind=['clap','thumb'] if k=='mix' else [k]*L,labs=['CLAP','THUMB'] if k=='mix' else None,notes=no))
    D.update(out=18.5,end=21);T=(0,.75,1.8,3,7,13,17,20)
elif g=='count':
    n=S['n'];assert 2<=n[0]<=8 and 4<=n[1]<=13 and 10<=n[2]<=24,'n : [2-8, 4-13, 10-24]'
    pop=bool(S.get('pop'))
    if pop: assert n[0]<=6 and n[1]<=10 and n[2]<=18,'pop : [2-6, 4-10, 10-18]'
    D.update(pop=pop,out=15,end=18,lv=[dict(s=.9,rev=4,e=4.9,c=3,r=3,n=n[0]),dict(s=4.9,rev=8.5,e=9.5,c=4,r=4,n=n[1]),dict(s=9.5,rev=None,e=15,c=5,r=6,n=n[2])]);T=(0,.7,2,4.7,7,12,17)
    if pop:
        for l,(cc,rr,d) in zip(D['lv'],((2,2,.26),(3,3,.22),(4,4,.2))):
            a=l['s']+.35;b=(l['rev'] or l['e'])-.55;w=(b-a)/(l['n']-1);l.update(c=cc,r=rr,pop=[]);free=[0]*(cc*rr)
            for q in range(l['n']):
                x=round((a+q*w+(R.uniform(-.2,.2)*w if 0<q<l['n']-1 else 0))*60)/60;h=R.choice([j for j in range(cc*rr) if free[j]<=x and not(l['pop'] and l['pop'][-1][1]==j)]);l['pop'].append([x,h,d]);free[h]=x+d+.18+.14
elif g=='code':
    C=S['codes'];assert [len(c) for c in C]==[3,4,5] and all(x in(0,1,2) for c in C for x in c) and all(a!=b for c in C for a,b in zip(c,c[1:])),'codes : longueurs 3,4,5 ; valeurs 0-2 ; jamais deux fois de suite le meme doigt'
    t=.9;B=.55;LV=[]
    for c in C:
        m=len(c);w=[round(t+.5+i*B,3) for i in range(m)];y=t+.5+m*B+.15;tu=[round(y+.35+i*B,3) for i in range(m)];rev=round(y+.35+m*B,3);e=round(rev+.85,3);LV.append(dict(s=round(t,3),code=c,watch=w,turn0=round(y,3),turn=tu,rev=rev,e=e));t=e
    D.update(out=round(t,3),end=round(t+3.1,3),lv=LV,B=B);T=(0,1.2,2.2,4.6,6,14.2,21)
elif g=='beat':
    C=S['grid'];assert len(C)==4 and all(len(c)==8 and set(c)<={0,1,2} for c in C),'grid : 4 manches de 8 gestes ; 0 poing, 1 main, 2 pouce'
    t=0;LV=[]
    for i,c in enumerate(C):
        b=60/(100,122,146,172)[i];m=1 if i==0 else 2;LV.append(dict(s=round(t,4),p=round(t+m*b,4),b=b,e=round(t+(m+8)*b,4),c=c));t=LV[-1]['e']
    D.update(out=round(t,3),end=round((t+2.5)*60)/60,lv=LV);T=(0,.65,1.9,4,7,11,15,t+1.2)
else: sys.exit('jeu inconnu : '+g)
os.chdir(W);json.dump(D,open('d.json','w'));sp.run([sys.executable,H+'/sound.py'],check=True)
N=int(D['end']*60);q=(N+3)//4;ps=[sp.Popen(['node',H+'/render.js','v',str(i*q),str(min(N,i*q+q)),f'p{i}.mp4']) for i in range(4)];assert not any(p.wait() for p in ps),'rendu rate'
open('l.txt','w').write(''.join(f"file 'p{i}.mp4'\n" for i in range(4)))
sp.run(['ffmpeg','-y','-loglevel','error','-f','concat','-i','l.txt','-i','m.wav','-c:v','copy','-af','loudnorm=I=-14:TP=-1.5','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart',O],check=True)
# controles
r=lambda a:sp.run(a,capture_output=True).stdout
v=np.frombuffer(r(['ffmpeg','-v','error','-i',O,'-vf','scale=270:480:flags=area,format=gray','-f','rawvideo','-']),np.uint8).reshape(-1,480,270);bad=[]
if abs(len(v)/60-D['end'])>.05: bad.append(f'duree {len(v)/60}')
loop=abs(v[-1].astype(float)-v[0]).mean()
if loop>2: bad.append(f'boucle {loop:.1f}')
miss=tot=0;late=0
for rd in D['rounds']:
    X={2:[35,143],3:[23,101,179]}[len(rd['kind'])]
    for t,ls in rd['notes']:
        i=round(t*60)
        for l in ls:
            s=np.median(v[i-7:i+9,245:257,X[l]+10:X[l]+14].reshape(16,-1),axis=1);k=[j for j in range(1,16) if s[j]>215 and s[j-1]<=215];tot+=1
            if k: late=max(late,abs((i-7+k[0])/60-t)*1e3)
            else: miss+=1
if miss or late>40: bad.append(f'synchro : {miss} cibles manquees, ecart {late:.0f} ms')
a=np.frombuffer(r(['ffmpeg','-v','error','-i',O,'-ac','1','-ar','44100','-f','f32le','-']),np.float32)
if len(a)<(D['end']-.1)*44100 or np.sqrt((a**2).mean())<.03: bad.append('son absent ou trop faible')
for i,t in enumerate(T): sp.run(['ffmpeg','-y','-v','error','-ss',str(t),'-i',O,'-frames:v','1','-vf','scale=270:-1',f'k{i}.png'])
sp.run(['ffmpeg','-y','-v','error','-i','k%d.png','-vf',f'tile={len(T)}x1','-frames:v','1','-update','1','sheet.png'])
print(json.dumps(dict(ok=not bad,problemes=bad,duree=len(v)/60,cibles=tot,ecart_ms=round(late),apercu=W+'/sheet.png',reponse=S.get('n',[None])[-1])));sys.exit(bool(bad))
