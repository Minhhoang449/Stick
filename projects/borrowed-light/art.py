"""Borrowed Light. Episode-specific artwork in a 960x540 design space."""
import skia as sk
from math import sin,cos,pi,exp,sqrt,atan2
from functools import lru_cache
from contextlib import contextmanager
import random
INK='10162f'; PAPER='fff8ed'; GOLD='ffd353'; ICE='a2e4fc'; MID='24365c'; RED='eb7654'
tau=2*pi
def sat(n):return min(1,max(0,n))
def E(x,a=0,b=1):
    u=sat((x-a)/(b-a))
    return u*u*(3-2*u)
def L(a,b,p):return a+(b-a)*p
def pulse(t,delay=0):
    u=t-delay
    return max(E(u,i,i+.09)*(1-E(u,i+.38,i+.52)) for i in (0,.91,1.82))
def col(s,a=1):
    return int(s,16)|(round(255*sat(a))<<24)
def pen(q,w=0,a=1):
    P=sk.Paint(AntiAlias=True)
    if isinstance(q,str):P.setColor(col(q,a))
    else:P.setShader(q);P.setAlphaf(sat(a))
    if w:P.setStyle(sk.Paint.kStroke_Style);P.setStrokeWidth(w);P.setStrokeCap(sk.Paint.kRound_Cap);P.setStrokeJoin(sk.Paint.kRound_Join)
    return P
def grad(y,h,*colors):return sk.GradientShader.MakeLinear([(0,y),(0,h)],[col(s) for s in colors])
def rect(x,y,w,h,q,r=0,a=1,edge=0):
    C.drawRoundRect(sk.Rect.MakeXYWH(x,y,w,h),r,r,pen(q,edge,a))
def dot(x,y,r,q,a=1,w=0):
    if r>0 and a>0:C.drawCircle(x,y,r,pen(q,w,a))
def oval(x,y,w,h,q,a=1,edge=0):C.drawOval(sk.Rect.MakeXYWH(x-w,y-h,w*2,h*2),pen(q,edge,a))
def line(x,y,X,Y,q,w=2,a=1):C.drawLine(x,y,X,Y,pen(q,w,a))
def curve(x,y,m,n,X,Y,q,w=2,a=1):C.drawPath(sk.Path().moveTo(x,y).quadTo(m,n,X,Y),pen(q,w,a))
def poly(v,q,a=1,w=0):
    P=sk.Path().moveTo(*v[0])
    for z in v[1:]:P.lineTo(*z)
    P.close();C.drawPath(P,pen(q,w,a))
def glow(x,y,r,q=GOLD,a=.5):
    if a<=.001 or r<=0:return
    sh=sk.GradientShader.MakeRadial((x,y),r,[col(q,a),col(q,a*.32),col(q,0)],[0,.4,1])
    dot(x,y,r,sh)
@contextmanager
def g(x=0,y=0,s=1,rot=0,sy=None):
    C.save();C.translate(x,y);C.rotate(rot);C.scale(s,s if sy is None else sy)
    try:yield
    finally:C.restore()
def zoom(x,y,z,tilt=0):
    C.translate(480,270);C.rotate(tilt);C.scale(z,z);C.translate(-x,-y)
def glint(x,y,r,q=PAPER,a=1):
    poly([(x,y-r),(x+r*.15,y-r*.18),(x+r*.72,y),(x+r*.12,y+r*.16),(x,y+r),(x-r*.12,y+r*.15),(x-r*.72,y),(x-r*.15,y-r*.18)],q,a)
def ray(x,y,X,Y,r=32,hue='ffc14c'):
    n=atan2(Y-y,X-x)
    b,d=-sin(n)*r,cos(n)*r
    poly([(x,y),(X+b,Y+d),(X-b,Y-d)],hue,.12)
    glow(X,Y,r*1.9,hue,.43)
def magic(x,y,t,r=65,k=16,a=1):
    for i in range(k):
        u=(i*.382+t*.4)%1; angle=i*17.15+t*.18
        glint(x+cos(angle)*r*u,y+sin(angle)*r*u,1+5*(i%3)*.5,GOLD,sin(pi*u)*a)
def star(x,y,r,rot=0,face='smile',aura=1,eyes=True):
    glow(x,y,r*(2.8+.12*sin(T*5)),'ffae32',.7*aura)
    glow(x,y,r*1.7,'ffdf4d',.72*aura)
    with g(x,y,r/50,rot):
        pts=[]
        for i in range(10):
            a=i*pi/5-pi/2;d=49 if i%2==0 else 27
            pts.append((d*cos(a),d*sin(a)))
        poly(pts,'ffb42f',1,8);poly(pts,grad(-45,40,'fff7a2','ffdb45','ffae2a'))
        poly(pts,'fff7ba',.95,3)
        line(-4,-33,-10,-20,PAPER,3,.85)
        if eyes:
            for sign in (-1,1):
                xx=sign*12
                oval(xx*1.55,7,6,3,'f57935',.57)
                if face=='sleep' or (face=='wink' and sign>0):
                    curve(xx-4,-1,xx,-6,xx+4,-1,'582e2e',3)
                else:
                    hy=-7 if face=='look' else -2
                    oval(xx,hy,3.5,5,'492738');dot(xx+1,hy-2,1,'ffffff')
            if face=='o':oval(0,7,3.5,4,'6b3640')
            else:curve(-5,6,0,0 if face=='look' else 12,5,6,'773b29',2)
def streak(x,y,X,Y,amount,r=17):
    for i in range(19,-1,-1):
        u=sat(amount-i*.012)
        px=L(x,X,u);py=L(y,Y,u*u)
        if i:dot(px,py,r*(1-i/21),'ffd570',.65-i*.031)
        else:star(px,py,r,amount*300,eyes=False)
def limb(v,q,w):
    for A,B in zip(v,v[1:]):line(*A,*B,q,w)
def hand(x,y,r=12):
    dot(x,y,r+2.5,INK);dot(x,y,r,PAPER)
def lamp(x,y,k=1,angle=0,on=1):
    with g(x,y,k,angle):
        if on:ray(23,0,176,0,43)
        rect(-28,-9,52,18,INK,5);rect(-24,-6,39,12,'526585',3)
        poly([(11,-8),(27,-17),(27,17),(11,8)],INK)
        rect(22,-14,6,28,GOLD if on else '698695',3)
        glow(32,0,60,'ffda70',.66*on)
        dot(-2,-9,4,RED)
def hero(x,y,s=1,mode='happy',gaze=1,turn=0,arms='idle',walk=0,run=False,gran=False,light=0,lean=0,blink=0):
    # Feet at y, head center y-180. Local space keeps joints attached under camera motion.
    with g(x,y,s):
        oval(0,1,48,6,INK,.48)
        dy=-abs(sin(walk))*(11 if run else 5)+2*sin(T*2.7)
        for i in [-1,1]:
            step=sin(walk)*i*(42 if run else 22)
            ex=i*12+step;ey=-6-(max(0,i*cos(walk))*(24 if run else 11) if walk else 0)
            limb([(i*9,-76+dy),(i*13+step*.56+(13 if run else 0),-42+dy),(ex,ey)],INK,9)
            rect(ex-10,ey-7,27,14,INK,7);rect(ex-7,ey-4,21,7,'f0e8dc',4)
        with g(0,dy,1,lean):
            left=(-41,-70);right=(43,-72)
            if arms=='hold':left=(36,-92);right=(76,-102)
            if arms=='torch':right=(65,-127)
            if arms=='throw':left=(-19,-189);right=(64,-211)
            if arms=='pull':left=(66,-108);right=(88,-127)
            if arms=='wave':right=(68+sin(T*8)*9,-188)
            if arms=='run':left=(-39+sin(walk)*40,-106);right=(30-sin(walk)*42,-100)
            if isinstance(arms,tuple):left,right=arms
            limb([(20,-133),(40+(right[0]-40)*.37,-100+(right[1]+72)*.5),right],INK,9)
            hand(*right)
            outer=[(-25,-148),(-36,-64),(34,-64),(24,-148)]
            poly(outer,INK,1,9);poly(outer,grad(-154,-58,'ff9980' if gran else '448aff','bc454e' if gran else '1642b5'))
            poly([(-24,-135),(-4,-114),(29,-138),(28,-147),(-25,-149)],'803c54' if gran else '123784')
            line(-4,-118,-5,-100,PAPER,2.5);line(6,-119,10,-104,PAPER,2.5)
            if not gran:
                poly([(8,-95),(-5,-83),(1,-83),(-3,-73),(12,-87),(5,-87)],GOLD)
                curve(-29,-136,-52,-127,-32,-108,INK,9);curve(-29,-136,-52,-127,-32,-108,'2863d2',4)
            with g(0,-182,1,turn):
                if gran:dot(-34,-42,22,INK);dot(-34,-42,18,'abb5cc')
                dot(0,0,53,INK);dot(0,0,48,grad(-40,52,'fffffc','fff7e8','d0d7ef'))
                if light>0:glow(29,17,56,'ffd06e',.65*light)
                if gran:curve(-40,-20,-23,-8,-8,-42,'9ca3bb',7)
                else:
                    poly([(-30,-42),(-39,-60),(-13,-49),(-15,-65),(12,-52),(17,-48),(0,-40)],INK)
                with g(gaze*10,0):
                    for i in (-1,1):
                        u=i*18
                        yy=(-5 if mode=='up' else 4 if mode=='sad' else 0)
                        if gran:dot(u,0,14,'533854',1,3)
                        if blink or (T%3.47<.105 and mode!='shock') or mode in ['laugh','strain']:
                            curve(u-6,yy,u,yy-6,u+6,yy,INK,3)
                        else:
                            oval(u+gaze*2.5,yy,4.6,8 if mode=='shock' else 6.2,INK)
                            dot(u+gaze*2.5+1,yy-2,1.3,PAPER)
                        h=-18+(-6 if mode in ['shock','up'] else 0)
                        slope=-6 if mode in ['sad','worry'] else 5 if mode in ['strain','run'] else -2
                        line(u-i*8,h+slope,u+i*7,h-slope*.6,INK,3.8)
                        oval(u*1.5,13,7,3.4,'ed9481',.53)
                    if gran:line(-4,-1,4,-1,'533854',3)
                    if mode in ['up','shock']:oval(0,18,5,6,INK)
                    else:curve(-9,18,0,32 if mode in ['happy','laugh'] else 9 if mode in ['worry','sad'] else 17,9,18,INK,3.4)
            if arms=='torch':lamp(*right,.92,on=pulse(T,40.83) if T<45 else pulse(T,166.83))
            limb([(-23,-128),((-52 if left[0]<0 else -19),-103+(left[1]+70)*.38),left],INK,9)
            hand(*left)
def sky(dusk=0,stars=True):
    rect(-320,-300,1600,1150,grad(-90,460,'0c123b','2b4080' if dusk else '213668','bd7094' if dusk else '5666a4','ffb790' if dusk else '8097c3'))
    glow(692,80,255,'5a8de7',.3)
    if stars:
        for i in range(115):
            xx=(i*331.37+T*.65)%1320-180;yy=(i*i*57.02)%479-68
            a=.59+.34*sin(i+T*1.65)
            if i%11==0:glint(xx,yy,4+2*a,'c6ddff',a)
            else:dot(xx,yy,.45+i%4*.29,'ccdef8',a)
    for j in range(6):
        with g((j*239+T*(2+j%3))%1550-280,130+(j*77)%170):
            for dx,dy,r in [(0,0,90),(84,5,72),(-66,6,48)]:
                oval(dx,dy,r,6+j*1.5,'a7b3de',.076)
def moon(x=740,y=105,r=50):
    glow(x,y,r*3,'d2edff',.31)
    dot(x,y,r,'ffedbc')
    for i in range(6):dot(x+r*.6*cos(i*3.8),y+r*.42*sin(i*3.8),r*(.06+i*.014),'ebb997',.26)
@lru_cache(None)
def architecture(layer):
    rng=random.Random(722+layer)
    blocks=[];x=-300
    while x<1250:
        w=rng.randrange(39,91);y=rng.randrange(147+layer*64,263+layer*44)
        blocks.append((x,y,w,rng.randrange(4),rng.random()))
        x+=w+3
    return blocks
def city(power=1,pan=0,dusk=0,water=True):
    sky(dusk);moon()
    for level in range(3):
        with g(pan*(level+1),0):
            for x,y,w,k,f in architecture(level):
                if x+w+pan*(level+1)<-110 or x+pan*(level+1)>1100:continue
                base=['344376','22335e','162448'][level]
                rect(x,y,w,475-y,base)
                rect(x+w*.71,y,w*.29,475-y,INK,0,.29)
                if k==0:poly([(x-3,y),(x+w/2,y-w*.45),(x+w+3,y)],base)
                if k==1:rect(x+w*.34,y-16,w*.57,19,base);line(x+w*.7,y-36,x+w*.7,y,base,2)
                if k==2:rect(x-4,y-6,w+8,8,base)
                for a in range(int((w-6)/16)):
                    for b in range(min(8,int((403-y)/20))):
                        n=(f*3+a*.65+b*.27)%1
                        on=(n>.35 and power>(x/1200+.15 if 0<power<1 else 0))
                        if on:rect(x+8+a*16,y+9+b*20,7,11,'ffdf92' if n>.58 else 'ff9c66',1,.55+level*.17)
                        elif level==2:rect(x+8+a*16,y+9+b*20,7,11,'2b3e6c',1)
    if water:
        rect(-300,400,1700,400,grad(400,575,'314777','101b3d'))
        for i in range(145):
            xx=(i*139.24)%1160-80+5*sin(i+T*1.5)
            yy=406+(i*17.7)%182
            line(xx,yy,xx+5+i%7*4,yy,'ffc980' if i%4==0 and xx<965*power else '89b2de',2,.44)
        rect(-50,394,1100,9,INK)
def roof(y=427):
    rect(-320,y,1600,300,grad(y,y+80,'34426c','0c1633'))
    rect(-320,y,1600,6,'7082ac')
    for x in range(-200,1240,135):line(x,y,x+48,y+80,INK,4,.46)
    for i in range(-1,9):
        rect(144*i,329,7,y-329,'121f3e')
        dot(144*i+3,330,7,'1a2a4c')
    rect(-250,333,1500,8,'142044')
    line(-250,334,1300,334,'8494b9',2)
def dial(x,y,r,ang=22,needle=True):
    with g(x,y,r/100):
        for k,q in [(109,INK),(104,'c38455'),(99,'634656'),(92,'f5c287'),(89,'ffe5ad')]:dot(0,0,k,q)
        for i in range(60):
            with g(rot=i*6):
                line(0,-84,0,-74 if i%5==0 else -81,'594051',3 if i%5==0 else 1)
        for k,r1 in [(233,48),(326,67)]:
            with g(rot=k):poly([(0,-r1),(-5,-19),(0,10),(5,-19)],'2a2341')
        if needle:
            with g(rot=ang):line(0,14,0,-79,'ae4048',3)
        dot(0,0,7,'453249');dot(0,0,4,'ef945a')
def tower(x,y,s,a=10):
    with g(x,y,s):
        rect(-80,-78,160,700,'202a4b')
        for j in range(4):rect(-68+38*j,98,20,420,'101d3a',9)
        for j in [-1,1]:rect(77*j-5,-75,10,600,'344068')
        poly([(-104,-87),(0,-223),(104,-87)],'14223e')
        poly([(0,-223),(0,-87),(-87,-87)],'30416b')
        rect(-103,-93,206,15,'bd805a')
        line(0,-213,0,-257,'1b203d',5);dot(0,-252,7,GOLD)
        rect(-95,76,190,15,'151e3e')
        dial(0,0,65,a)
def fade(alpha):rect(-1200,-1200,3400,3000,'060d24',0,alpha)

def window(on=1,close=True):
    if close:
        rect(-300,-100,1500,800,grad(-100,480,'344570','132047'))
        for j in range(9):
            for k in range(10):
                xx=(k*139+(j%2)*70)-120
                rect(xx,j*72,136,69,'0e1936',4,.21)
    rect(194,25,572,429,INK,16)
    rect(214,42,532,387,grad(50,433,'38476f','1d2548'))
    rect(214,42,532,387,grad(40,430,'da8161','9c5360'),0,on*.95)
    glow(427,256,246,'ffd776',.55*on)
    for x in (234,726):
        sign=1 if x<450 else -1
        poly([(x-20*sign,42),(x+100*sign,42),(x+26*sign,274),(x+45*sign,428),(x-20*sign,428)],'723c59')
        line(x,50,x+sign*20,247,'a35869',9)
    rect(207,41,547,16,INK)
    for x in (214,744):rect(x,46,7,387,'e9ae7e')
    hero(400,535,1.82,'happy' if on>.1 else 'worry',1,turn=sin(T*2)*3,arms='wave' if on>.1 else 'idle',gran=True,light=on)
    line(593,385,593,296,INK,15)
    rect(548,379,90,19,INK,6)
    poly([(541,314),(652,314),(627,235),(564,235)],'48547c')
    poly([(541,314),(652,314),(627,235),(564,235)],'ffd270',on)
    glow(593,275,180,'ffb548',on*.84)
    rect(193,395,574,68,INK)
    rect(166,391,628,27,'667598',6)
    rect(168,395,623,4,'ffca83',0,on*.9)
    rect(170,417,622,135,grad(417,540,'253455','0b1331'))
def meteor_path(p):
    streak(110,-50,840,438,p,17)
    if .1<p<1:
        for j in range(23):
            k=p-j*.009
            glint(110+k*730, -50+488*k*k+sin(j*14)*23,2+j%5,'ffe089',1-j/23)
def palms(u):
    for side in [-1,1]:
        with g(480,330+u,side,-4*side,1):
            line(357,241,136,56,INK,102)
            line(357,241,136,56,'2968e4',78)
            poly([(4,-18),(104,-35),(170,-91),(191,-85),(186,-15),(134,63),(49,48)],INK,1,28)
            poly([(4,-18),(104,-35),(170,-91),(191,-85),(186,-15),(134,63),(49,48)],PAPER,1,13)
            poly([(4,-18),(104,-35),(170,-91),(191,-85),(186,-15),(134,63),(49,48)],PAPER)
            curve(13,0,70,9,115,-4,'e6b287',6)
def blur_bg():
    rect(-150,-80,1250,760,grad(0,540,'1b2656','394277','151e44'))
    for i in range(27):
        xx=(i*149.2+sin(T*.72+i)*15)%1070-50; yy=(i*137)%450
        q='ffa961' if i%2 else '92cfef'
        dot(xx,yy,8+i%6*4,q,.16)
        glow(xx,yy,42,q,.14)
def flock(x,y):
    for i in range(6):
        u=x+i*42;v=y+abs(i-2)*27;d=sin(T*6+i)*11
        curve(u-14,v+d,u-4,v-6,u,v,INK,3);curve(u,v,u+5,v-6,u+15,v+d,INK,3)
def gear(x,y,r,angle):
    with g(x,y,r/100,angle):
        for angle in range(0,360,30):
            with g(rot=angle):rect(-10,-108,20,28,'cb8054',3)
        dot(0,0,89,'865049');dot(0,0,83,'edaa63',1,10);dot(0,0,65,'20233f')
        for a in range(0,360,60):
            with g(rot=a):rect(-8,-70,16,72,'cf8055')
        dot(0,0,30,'edb469');dot(0,0,17,MID);dot(0,0,9,'b96341')
def home_lights(p):
    # A strand of large lights tracing the bend in the river
    for i in range(8):
        x=i*135-12
        y=336+12*sin(i*13)
        line(x,y,x,419,INK,6)
        line(x,y-44,x,y,INK,3)
        rect(x-13,y-47,26,40,'1c2747',4)
        rect(x-8,y-42,16,26,'ffdf8a' if p>x/960 else '384467',3)
        if p>x/960:glow(x,y-30,63,'ffb451',.64)
def paint(cv,shot,j,frame,fps,data):
    global C,T
    C=cv;C.scale(2,2)
    t=j/fps;p=j/(shot['frames']-1);T=t+shot['second'];k=shot['id']
    q=E(p);bob=sin(T*3.8)
    hit=(data['chapter']['events'].get(k,frame-j)-frame+j)/fps
    with g():
        if k=='meteor':
            zoom(458+48*q,250+24*q,1.12,-2+2*p)
            city(1,-8*p);tower(720,322,.89,38+T*6)
            meteor_path(.08+.87*p)
        elif k=='catch':
            zoom(485,245,1.16+.12*p)
            city(1);roof()
            d=E(t,0,hit);bounce=sin(10*(t-hit))*exp(-4*(t-hit))*12 if t>=hit else 0
            hero(433,442+bounce,1.46,'up' if t<hit else 'shock',1,-12+9*d,((56*d-28,-78-38*d),(48+39*d,-98-25*d)),light=d)
            if t<hit:streak(816,-80,518,226,d,46)
            else:
                star(518,226+bounce+bob*4,47,7*bob,'shock')
                magic(515,226,t,118)
        elif k in ('wink','lap'):
            blur_bg()
            zoom(480,260,1+.11*p)
            h=sin(t*2)*8+((1-q)*48 if k=='lap' else 0)
            palms(h)
            iswink=k=='wink' and hit<t<hit+.51
            star(480,218+h,147,7*sin(t*2),'wink' if iswink else 'smile',1)
            if k=='lap':
                for i in range(3):glint(480+110*cos(i*2.1+t*4),75+h+18*sin(i*2.1+t*4),10,GOLD)
            magic(475,200,t,253,21)
        elif k in ('loss','gulp','cascade','last'):
            zoom(480,255,1.12-.08*p if k!='gulp' else 1.03+.18*p)
            amount=1-E(t,.43,3.38)
            if k=='cascade':amount=E(t,.3,4.25)
            if k=='last':amount=1
            city(amount,5*p);tower(185,300,.88,55+T*4)
            home_lights(amount)
            if k in ('gulp','cascade'):
                for i in range(48):
                    b=(t/2.6+i*.078)%1
                    if k=='cascade':b=1-b
                    x=L((i*457)%962,620,b)+sin(i+b*6)*80*(1-b)
                    y=L(305+i%6*13,126 if k=='gulp' else -14,b)
                    glint(x,y,3+i%5,'ffdb77',sin(b*pi));glow(x,y,17,'ffb249',.48*sin(b*pi))
                if k=='gulp':star(620,126,20+q*37,T*46,'o')
            if k=='last':
                glow(523,286,188,'ffab51',.18)
                for i in range(3):
                    z=pulse(t,.7+i*1.57)
                    x,y=[(322,321),(766,266),(474,86)][i]
                    glint(x,y,7+25*z,'ffe6a0');glow(x,y,13+94*z,'ffbc52',z)
                fade(E(t,6.3,8.95))
            if k=='loss':fade(E(p,.74,1))
        elif k=='back':
            zoom(480,265,1.34-.31*q,-10+10*q)
            city(1,10*p,1)
            dial(480,273,251,38+2160*(1-q))
            flock(1150-1530*p,292-85*p)
            fade(1-E(t,0,.48))
        elif k=='home':
            zoom(462-34*p,271,1.01+.14*p)
            city(1,15*p,1);roof()
            hero(218+162*E(p,0,.7),435,1.31,'happy',1,-5*E(p,.62,1),walk=min(t,3.5)*5.38)
            flock(1040-1280*p,97+23*p)
        elif k=='island':
            zoom(530+38*q,252,1.06+.37*q)
            city(1,-20*p,1)
            rect(483,146,157,254,INK)
            poly([(464,151),(565,70),(660,151)],'141b37')
            for yy in [169,235,301]:
                for xx in [499,544,589]:rect(xx,yy,32,45,MID,2)
            with g(562,221,.145):
                with g(-480,-270):window(.94,False)
            glow(563,215,92,'ffa653',.76)
        elif k in ('grandma','empty','again'):
            zoom(470,239,1.08+.12*q if k!='empty' else 1.19-.18*q)
            sky();on=.25+.75*pulse(t,1.4) if k!='empty' else .022
            window(on)
            if k!='empty':glow(600,271,200,'ffc156',.35*on)
        elif k in ('read','miss','wait','bonk','strain'):
            zoom(476,250,1.02+.09*p,(-4+5*p) if k=='strain' else 0)
            blur_bg() if k in ('read','bonk') else sky()
            b=E(t,hit,hit+.14)*(1-E(t,hit+.14,hit+.57)) if k=='bonk' else 0
            dy=60 if k=='bonk' else 0
            mode={'read':'happy','miss':'sad','wait':'up','bonk':'shock','strain':'strain'}[k]
            if k=='bonk' and p>.62:mode='happy'
            if k=='miss' and p>.72:mode='happy'
            hero(471,797+dy+19*b,3.24,mode,1,turn=5*bob if k=='strain' else -9*q,light=.36 if k=='read' else 0,blink=b>.6)
            if k=='bonk':
                star(463+q*33,-75+158*E(t,.04,hit)+20*b+5*bob,52,-18+q*20)
                magic(473,100,t,120,16,b)
            if k=='wait':fade(1-E(t,0,.56))
            if k=='read':glow(590,220,160,GOLD,.21+.37*pulse(t,0))
            if k=='miss':
                glint(570,212,9,GOLD)
                dot(596,256+E(p,.28,.89)*56,8,'97d4ff',.88);dot(597,252+E(p,.28,.89)*56,3,PAPER)
            if k=='strain':wind(t)
        elif k in ('reply','answer','oops'):
            zoom(464,271,1.16+.07*p)
            city(1,-p*5);roof()
            d=pulse(t,.83)
            hero(333,470,1.69,'up' if k=='oops' else 'happy',1,-11 if k=='oops' else -4,arms='torch')
            if k!='oops':
                poly([(481,256),(1030,104),(1030,420)],'ffe480',d*.48)
                glow(515,256,170,'ffe08c',d)
            else:streak(990,-80,554,205,q,24)
        elif k=='wash':
            city(1,8*p)
            line(104,107,104,570,INK,22);line(881,116,881,550,INK,20)
            b=sin(max(p-.36,0)*18)*exp(-max(p-.36,0)*6)
            curve(104,156,495,252+b*100,881,156,INK,6)
            for i,x in enumerate([159,282,591,718]):
                with g(x,174+(19 if i in [1,2] else 0)+b*29,1,5*sin(t*3+i)+8*b):
                    rect(0,0,94,121,['db6c5d','f6deb9','5d8da9','f1af56'][i],4)
                    rect(0,91,94,8,PAPER,0,.7)
                    for dx in [8,74]:rect(dx,-11,11,25,'ac6e49',2)
            u=max(0,(p-.42)/.58)
            yy=-48+229*min(1,p/.42)**2+25*b-163*sin(u*pi)+231*u*u
            star(556-280*p,yy,39,p*490,'o')
        elif k in ('sniff','sip'):
            blur_bg()
            zoom(480,266,1.07+.16*q)
            on=1 if k=='sniff' else 1-E(t,.5,hit+.6)
            lamp(262,323,4.4,-13*on,on)
            star(659-91*E(p),178+45*q+11*sin(t*6),103+13*(1-on),-20+8*bob,'o')
            if k=='sip':
                for i in range(11):
                    b=(i/11+t*.9)%1
                    dot(L(377,546,b),L(291,235,b)-sin(b*pi)*34,8*sin(pi*b),GOLD,on)
        elif k=='street':
            zoom(461+65*p,258,1.26)
            city(1,-18*p);roof(436)
            for i in range(5):
                x=85+202*i;on=1-E(p,.07+i*.17,.19+i*.17)
                line(x,224,x,435,INK,11)
                rect(x-26,125,52,106,INK,10);rect(x-18,142,36,62,'414e81',7)
                rect(x-18,142,36,62,GOLD,7,on);glow(x,178,99,'ffb336',on*.79)
            star(55+940*p,143+58*bob,35+18*p,17*bob,'o')

        elif k=='shake':
            sky();roof()
            zoom(458,268,1.04+.09*p)
            v=sin(t*15)*14*(1-E(p,.6,1))
            hero(343,486,1.64,'worry',1,4*bob,arms=((-42,-65),(71,-131+v)))
            lamp(457,277+1.63*v,1.9,84+v,0)
            star(685,256+bob*11,74,7*bob,'look')
            magic(686,260,t,128,12)
        elif k=='up':
            sky();moon(736,123,60)
            zoom(470,270,1.11+.05*p)
            hero(264,522,1.53,'up',1,-10*q)
            star(533,330-210*q+bob*8,64,4*bob,'look')
            magic(530,338-210*q,t,117,13)
        elif k in ('family','ignite'):
            zoom(480,243,1.16-.14*p)
            sky();glow(488,256,360,'727df1',.26)
            dots=[(195,256),(331,125),(459,239),(649,167),(776,302),(498,347)]
            for i,(x,y) in enumerate(dots[:5]):
                if i<4:line(x,y,*dots[i+1],ICE,1,.27)
                d=pulse(t,.64) if k=='family' else .4
                glow(x,y,41+39*d,'ffbf4e',.4+.39*d)
                glint(x,y,14+16*d,'ffe087')
            if k=='family':
                star(498,464-90*q,48,8*bob,'look')
            else:
                n=E(t,hit-.45,hit+.3)
                glow(498,345,230,'ffda5a',.75*n)
                star(498,345,n*(31+8*bob),-6,'laugh')
                magic(498,345,t,260,33,n)
        elif k=='goal':
            zoom(485,304-73*q,1.16)
            city(0);tower(533,280,1.08,60+p*24)
            hero(260,454,.92,'up',1,-10,arms='run');star(334,293+bob*8,23,bob*10,'look')
        elif k=='dash':
            sky()
            with g(-((t*235)%182),0):
                for i in range(8):
                    x=i*182
                    rect(x,102,176,341,MID)
                    for j2 in (0,1):
                        rect(x+19+74*j2,133,54,82,INK,8)
                        rect(x+43+74*j2,133,6,82,MID)
                    rect(x+18,263,143,177,INK,4)
                    for l in range(10):rect(x+23,290+l*14,133,10,'364167')
                    for l in range(6):rect(x+6+l*27,239,27,43,RED if l%2==0 else 'e0a382',6)
            rect(-60,425,1080,136,'171e39')
            hero(329+p*157,426,1.28,'run',1,0,'run',t*14,True,lean=13)
            star(242+p*131,230+20*bob,42,24*bob,'o')
            wind(t)
        elif k=='steps':
            rect(0,0,960,540,grad(0,540,INK,'39416e'))
            for x in range(4):
                X=x*312-(220*t)%312
                rect(X,64,155,450,'526197',78)
                line(X+77,70,X+77,516,INK,10)
                line(X,192,X+155,192,INK,9)
            for i in range(27):
                x=i*42-45-((t*190)%42)
                y=493-.37*x
                rect(x,y,44,500,'101833')
                rect(x-4,y-6,52,7,'ae7e64')
            hero(413+61*p,335-22*p,1.03,'run',1,-5,'run',t*14.21,True,lean=18)
            star(283+61*p,198+12*bob,35,bob*6,'o')
            magic(248,189,t,88)
        elif k=='gear':
            blur_bg()
            for x in range(6):line(132*x+33,0,132*x+33,540,INK,6)
            gear(243,353,218,T*51)
            gear(699,181,234,-T*51+17)
            glow(460,271,165,'ffa158',.3)
            star(358+245*q,500-530*q,31-12*sin(p*pi),p*360,'o')
        elif k=='door':
            sky();moon();wind(t)
            roof(349)
            rect(275,327,400,40,INK,8)
            u=E(t,.1,hit)
            line(305,332,305+340*cos(u*2.1),332-304*sin(u*2.1),'72505a',26)
            star(535+115*u,396-267*u+bob*12,37,16*bob)
            C.save();C.clipRect(sk.Rect.MakeXYWH(0,0,960,340))
            hero(467,605-237*E(t,.48,2.36),.99,'up',1,0,'wave');C.restore()
            rect(267,340,429,46,'222649',5)
            rect(270,341,426,5,'ba7763')
        elif k=='try':
            sky();moon();roof()
            u=E(p,.26,.51)
            hero(344,440,1.44,'strain' if u<1 else 'up',1,-8,arms=((33-61*u,-97-53*u),(68,-102-105*u)))
            star(422+110*u,235-180*u-130*E(p,.53,.92),52,180*q,'o')
            wind(t)
        elif k=='fall':
            sky()
            for i in range(28):
                x=140+i*25
                line(x,84+abs(i-14)*5,x,89+abs(i-14)*5,ICE,1,.37)
            u=(p-.455)*2.3
            y=86+448*u*u
            star(393+223*p,y,55+30*p,280*p,'o')
            for i in range(8):
                glint(393+223*p+sin(12*i)*32,y+(i*13 if u<0 else -i*13),5,GOLD,.44)
        elif k=='idea':
            sky()
            dial(528,344,343,52+int(t)*6+E(t%1,.0,.15)*6)
            glint(635,163,11+8*bob,'ffffff')
        elif k in ('sit','bend','three','launch'):
            # The clock face is the springboard. The last star leaves along the hand's tangent.
            sky();wind(t)
            release=k=='launch'
            pull={'sit':0,'bend':E(p)*.64,'three':.72+p*.28,'launch':1-E(t,.6,hit)}[k]
            if k=='bend':zoom(646,261,1.36+.31*p)
            if k=='three':zoom(491+2*sin(t*17),249+1.7*bob,1.17+.22*p)
            if release:zoom(500,270-49*E(t,hit,2),1.28-.1*q)
            dial(346,347,301,0,False)
            dx=647-15*pull;dy=195+133*pull
            curve(344,346,530,200,dx,dy,INK,21)
            curve(344,346,530,200,dx,dy,'e66844',12)
            dot(345,346,26,INK);dot(345,346,17,GOLD)
            dot(dx,dy,19,'88414a');dot(dx,dy,9,RED)
            line(577,446,1042,446,INK,39)
            line(577,433,1042,433,'a36a50',6)
            hero(751,426,1.16,'up' if release or k=='sit' else 'strain',-1,-6,arms=((-86,-101),(-30,-76)),lean=-8)
            if not release or t<hit:
                line(dx,dy,634,306,'653236',6)
                line(dx,dy,634,306,'efb470',2)
            if k=='sit':
                h=74*abs(sin(t*5))*(1-q)
                star(dx-41,dy-42-h,51,-10+10*bob,'happy')
            elif not release or t<hit:
                star(dx-43,dy-43,50,-8+3*bob,'sleep')
                magic(dx,dy,t,119,18)
            else:
                e=E(t,hit,2.28)
                for i in range(23):
                    u=sat(e-i*.028)
                    dot(602+65*u,151-265*u,16-i*.6,'ffd456',.8-i*.033)
                star(602+65*e,151-265*e,50-31*e,429*e,'o')
                magic(619,165,t,310,57,1-q)
                rect(-130,0,1300,660,'ffefba',0,.75*exp(-(t-hit)*5))
            if k=='launch':fade(E(p,.76,1))
        else:raise ValueError(k)
    rect(0,359,960,181,sk.GradientShader.MakeLinear([(0,359),(0,540)],[col(INK,0),col('060921',.86)]))
    if T>177:fade(E(T,177,179.9))
def wind(t):
    for i in range(23):
        x=1100-((t*544+202*i)%1320);y=(i*71)%416
        line(x,y,x-52-i%4*18,y+14,ICE,1.6,.17)
