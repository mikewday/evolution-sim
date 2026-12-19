# Shared pieces for the student guide and the teacher's answer key: the real pond gene, the puzzles, bead and wheel drawing.
import math
BASES='TCAG'; AAS='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'
CODE={a+b+c:AAS[16*i+4*j+k] for i,a in enumerate(BASES) for j,b in enumerate(BASES) for k,c in enumerate(BASES)}
NAME={'A':'alanine','R':'arginine','N':'asparagine','D':'aspartate','C':'cysteine','Q':'glutamine','E':'glutamate','G':'glycine','H':'histidine','I':'isoleucine','L':'leucine','K':'lysine','M':'methionine','F':'phenylalanine','P':'proline','S':'serine','T':'threonine','W':'tryptophan','Y':'tyrosine','V':'valine','*':'stop'}
TYPE={'oily':'N','pos':'+','neg':'−','wat':'P','stop':''}
THREE={'A':'Ala','R':'Arg','N':'Asn','D':'Asp','C':'Cys','Q':'Gln','E':'Glu','G':'Gly','H':'His','I':'Ile','L':'Leu','K':'Lys','M':'Met','F':'Phe','P':'Pro','S':'Ser','T':'Thr','W':'Trp','Y':'Tyr','V':'Val'}
COL={'A':'#5cc06f','C':'#5b92e0','G':'#e2a93f','T':'#e2614f','U':'#e2614f'}
def kind(a): return 'oily' if a in 'AVLIMFWC' else 'pos' if a in 'KRH' else 'neg' if a in 'DE' else 'stop' if a=='*' else 'wat'
KCOL={'oily':'#e9c46a','pos':'#7aa8ee','neg':'#e8776b','wat':'#8fd6bf','stop':'#55636a'}
def translate(dna):
    out=''
    for i in range(0,len(dna)-2,3):
        a=CODE[dna[i:i+3]]; out+=a
        if a=='*': break
    return out
GENE='ATGGCAGAAAGTCTAACAGAAGTCAACCAGGTACTATCGTGA'   # Hydrogenovora immunis, gene 1 ("No known job"), live pond, year 62
assert translate(GENE)=='MAESLTEVNQVLS*'
def pt(s,i,c): return s[:i]+c+s[i+1:]
PUZ=[('A',pt(GENE,13,'C')),('B',pt(GENE,20,'G')),('C',pt(GENE,27,'T')),('D',GENE[:9]+'C'+GENE[9:])]
def diff(a,b):
    for i,(x,y) in enumerate(zip(a,b)):
        if x!=y: return i
    return min(len(a),len(b))
def beads(s, group=True, hi=None, rna=False, size=13):
    out=''
    for i,c in enumerate(s):
        if rna and c=='T': c='U'
        gap=' style="margin-right:%dpt"'%(3 if group and i%3==2 else 0.6)
        h=' hi' if hi is not None and i==hi else ''
        out+=f"<span class='bd{h}'{gap}><i style='background:{COL[c]}'>{c}</i></span>"
    return f"<span class='beads' style='--bs:{size}pt'>{out}</span>"
def blanks(n, size=13, group=True):
    return "<span class='beads' style='--bs:%dpt'>"%size + ''.join(f"<span class='bd'{' style=\"margin-right:3pt\"' if group and i%3==2 else ' style=\"margin-right:0.6pt\"'}><i class='blank'></i></span>" for i in range(n))+'</span>'
def aas(p, size=15):
    return "<span class='aas' style='--as:%dpt'>"%size+''.join(f"<i style='background:{KCOL[kind(a)]}'>{'■' if a=='*' else a}</i>" for a in p)+'</span>'
def aa_blanks(n,size=15): return "<span class='aas' style='--as:%dpt'>"%size+"<i class='blank'></i>"*n+'</span>'
def wheel(R=250):
    # standard RNA codon wheel: 1st letter centre, 2nd ring, 3rd ring, amino acids outside
    cx=cy=R+10; o=[f"<svg viewBox='0 0 {2*R+20} {2*R+20}' xmlns='http://www.w3.org/2000/svg' font-family='Inter'>"]
    def arc(r0,r1,a0,a1,fill):
        p=lambda r,a:(cx+r*math.cos(a),cy+r*math.sin(a))
        x0,y0=p(r1,a0);x1,y1=p(r1,a1);x2,y2=p(r0,a1);x3,y3=p(r0,a0);lg=1 if a1-a0>math.pi else 0
        if r0==0: return f"<path d='M{cx},{cy} L{x0:.1f},{y0:.1f} A{r1},{r1} 0 {lg} 1 {x1:.1f},{y1:.1f} Z' fill='{fill}' stroke='#fff' stroke-width='1.5'/>"
        return f"<path d='M{x0:.1f},{y0:.1f} A{r1},{r1} 0 {lg} 1 {x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f} A{r0},{r0} 0 {lg} 0 {x3:.1f},{y3:.1f} Z' fill='{fill}' stroke='#fff' stroke-width='1.2'/>"
    def txt(r,a,t,sz,col='#06141b',w=700):
        x=cx+r*math.cos(a);y=cy+r*math.sin(a)
        return f"<text x='{x:.1f}' y='{y:.1f}' font-size='{sz}' font-weight='{w}' fill='{col}' text-anchor='middle' dominant-baseline='central'>{t}</text>"
    r1,r2,r3,r4=0.2*R,0.42*R,0.62*R,0.99*R
    st=-math.pi/2; U='UCAG'
    for i,a in enumerate(U):
        a0=st+i*math.pi/2;a1=a0+math.pi/2; o.append(arc(0,r1,a0,a1,COL[a])); o.append(txt(r1*0.58,(a0+a1)/2,a,R*0.085))
        for j,b in enumerate(U):
            b0=a0+j*math.pi/8;b1=b0+math.pi/8; o.append(arc(r1,r2,b0,b1,COL[b])); o.append(txt((r1+r2)/2,(b0+b1)/2,b,R*0.06))
            for k,c in enumerate(U):
                c0=b0+k*math.pi/32;c1=c0+math.pi/32; o.append(arc(r2,r3,c0,c1,COL[c]+'cc')); o.append(txt((r2+r3)/2,(c0+c1)/2,c,R*0.036))
                aa=CODE[(a+b+c).replace('U','T')]
                o.append(arc(r3,r4,c0,c1,KCOL[kind(aa)]))
                mid=(c0+c1)/2; deg=math.degrees(mid); flip=90<deg%360<270
                rot=deg+180 if flip else deg
                lab=('■ stop' if aa=='*' else aa+' '+THREE[aa]+' '+TYPE[kind(aa)])
                if flip: lab=lab
                x=cx+(r3+r4)/2*math.cos(mid);y=cy+(r3+r4)/2*math.sin(mid)
                o.append(f"<text x='{x:.1f}' y='{y:.1f}' font-size='{R*0.034:.1f}' font-weight='650' fill='{"#fff" if aa=="*" else "#06141b"}' text-anchor='middle' dominant-baseline='central' transform='rotate({rot:.1f} {x:.1f} {y:.1f})'>{lab}</text>")
    o.append('</svg>'); return ''.join(o)
