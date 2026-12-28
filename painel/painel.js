{
  const D = JSON.parse(document.getElementById("dd").textContent),
    $ = (i) => document.getElementById(i),
    N = "\u00a0",
    br = (v, n = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: n, maximumFractionDigits: n }),
    mi = (v) =>
      v >= 1e9
        ? `R$${N}${br(v / 1e9, 1)}${N}bi`
        : v >= 1e6
          ? `R$${N}${br(v / 1e6, v < 1e7 ? 1 : 0)}${N}mi`
          : v >= 1e3
            ? `R$${N}${br(v / 1e3)}${N}mil`
            : `R$${N}${br(v)}`,
    esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
    calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const DIA = 864e5,
    D0 = Date.UTC(2020, 0, 1),
    hojeISO = () => new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10),
    HOJE = (Date.parse(hojeISO()) - D0) / DIA,
    dBR = (s) => s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4),
    CA = ["Software", "Conectividade", "Infraestrutura", "Impressão", "Serviços e segurança"],
    MM = "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" ");
  /* dados */
  const F = D.f.map((f) => ({ n: f[0], r: f[1], p: f.slice(2) })),
    U = D.u.map((u) => ({ n: u[0], p: u.slice(1) })),
    K = D.k.map((k) => ({ f: k[0], c: k[1], u: k[2], v: k[3], fim: k[4], k: k[5] })),
    porK = new Map(K.map((k) => [k.k.split("|")[0], k])),
    porR = new Map(F.map((f, i) => [f.r, i])),
    UG = new Map();
  Object.entries(D.ug).forEach(([i, s]) => s.split(" ").forEach((g) => UG.set(g, +i)));
  const limpa = (s) =>
      (s || "")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .toUpperCase()
        .trim(),
    notaTI = (s) => {
      const w =
          limpa(s)
            .replace(/^OBJETO:\s*/, "")
            .toLowerCase()
            .match(/[a-z]{2,}/g) || [],
        c = new Map();
      w.forEach((x, i) => {
        c.set(x, (c.get(x) || 0) + 1);
        if (i) {
          const b = w[i - 1] + " " + x;
          c.set(b, (c.get(b) || 0) + 1);
        }
      });
      let a = 0,
        n = 0;
      c.forEach((q, t) => {
        const m = Object.hasOwn(D.ti.termos, t) && D.ti.termos[t];
        if (m) {
          const v = (1 + Math.log(q)) * m[0];
          a += v * m[1];
          n += v * v;
        }
      });
      return n ? a / Math.sqrt(n) : -9;
    },
    ehTI = (s) =>
      notaTI(s) >= D.ti.corte &&
      !/QUALIDADE DE VIDA|BEM.ESTAR|TELEATENDIMENTO|TELEMARKETING|CALL CENTER|CONTACT CENTER|ALMOXARIFADO VIRTUAL/.test(limpa(s)),
    tipo = (s) => {
      const t = limpa(s);
      return /IMPRESS|SCANNER/.test(t)
        ? 3
        : /TELEF|INTERNET|LINK|MOVEL|COMUNICACAO DE DADOS|BANDA LARGA|MULTIMIDIA|PABX|TELECOM|FIBRA/.test(t)
          ? 1
          : /NOTEBOOK|COMPUTADOR|DESKTOP|TABLET|MONITORES|SWITCH|STORAGE|NOBREAK|ESTACOES|SERVIDOR/.test(t)
            ? 2
            : /SOFTWARE|LICENC|SUBSCRI|SISTEMA|MICROSOFT|ORACLE|ADOBE/.test(t)
              ? 0
              : 4;
    },
    acentua = (n) =>
      n.replace(
        /[A-Za-zÀ-ÿ]+/g,
        (w) =>
          D.ac[w] ||
          w
            .replace(/(\w{2})coes$/, "$1ções")
            .replace(/(\w{2})cao$/, "$1ção")
            .replace(/(\w{2})soes$/, "$1sões")
            .replace(/(\w{2})sao$/, "$1são")
            .replace(/(\w{2})stao$/, "$1stão"),
      ),
    bonito = (s) => acentua(bonito0(s)),
    bonito0 = (s) => {
      if (pessoa(s)) return "Fornecedor individual";
      s = (s || "")
        .replace(/\s*\(.*?\)/g, "")
        .replace(/\b(LTDA|EIRELI|EPP|S\.?\s?\/?A\.?)(?=\W|$)\.?/gi, "")
        .replace(/[\s,.\-/]+$/, "")
        .trim();
      return s == s.toUpperCase()
        ? s
            .toLowerCase()
            .replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase())
            .replace(/ (D[aeo]s?|E|Em|Para) /g, (m) => m.toLowerCase())
        : s;
    };
  const pessoa = (s) =>
    /^\d{2}\.\d{3}\.\d{3}\s|\d{11}|\bCPF\b/.test(s || "") ||
    !/LTDA|LIMITADA|\bS\.?\s?\/?A\b|EIRELI|S\/S|\b(COOPERATIVA|FUNDACAO|ASSOCIACAO|INSTITUTO|SERVICO|EMPRESA|CONSORCIO|SOCIEDADE|CIA|LTD|INC|GMBH)\b/.test(
      limpa(s),
    );
  let sel = null,
    mes = 0,
    chegou = [];
  let lk9 = -1,
    lv9 = 0;
  const limite = () => {
      const c = HOJE * 1e3 + mes;
      if (c !== lk9) {
        const d = new Date(D0 + HOJE * DIA);
        lv9 = mes ? (Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + mes + 1, 0) - D0) / DIA : HOJE;
        lk9 = c;
      }
      return lv9;
    },
    quando = () => {
      const d = new Date(D0 + limite() * DIA);
      return `${MM[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
    };
  /* chegada de contratos: junta sem repetir */
  const lugar = (u) => {
      const p = U[u].p,
        a = Math.random() * 6.28,
        b = Math.random() * 2 - 1,
        r = 1.5 + Math.random() * 0.5;
      return [p[0] + r * Math.cos(a), p[1] + r * 0.8 * b, p[2] + r * Math.sin(a)];
    },
    unid = (c) =>
      UG.get(String(c.cod)) ?? { 723000: U.findIndex((u) => u.n == "Defesa"), 810012: U.findIndex((u) => u.n == "Mulheres") }[c.cod];
  const FORA9 = /RADAR|CFTV|CIRCUITO\s+(INTERNO|FECHADO)|V[IÍ]DEO\s?-?MONITORAMENTO/i,
    TI9 = /INTERNET|SOFTWARE|LICEN[ÇC]|SERVIDOR|REDE (DE DADOS|L[ÓO]GICA|WIRELESS|LOCAL)|CABEAMENTO|\bLINK|TECNOLOGIA DA INFORMA/i;
  const junta = (l, fonte) => {
    let novos = 0;
    for (const c of l) {
      if (!c.id || chegou.some((x) => x.id == c.id && x.at >= c.at)) continue;
      const fim = (Date.parse(c.fim) - D0) / DIA,
        v = +c.v || 0;
      if (!(fim >= HOJE) || v < 1) continue;
      const num = String(c.num || "")
          .split("/")[0]
          .replace(/\D/g, "")
          .replace(/^0+/, ""),
        k = `${c.cod}-${num}${c.ano}`,
        ja = porK.get(k);
      let x;
      if (ja && fim > ja.fim) ja.fim = fim;
      if (ja) x = { ...c, v: ja.v, f: ja.f, u: ja.u, c: ja.c, alt: !ja.novo };
      else {
        if ((c.pub || c.ass || "").slice(0, 10) <= D.pos) continue;
        if (FORA9.test(c.obj) && !TI9.test(c.obj)) continue;
        const u = unid(c);
        if (u == null) continue;
        const r0 = String(c.doc || "")
            .replace(/\D/g, "")
            .slice(0, 8),
          r = (porR.has(r0) && r0) || (!pessoa(c.forn) && r0) ? r0 : "ind-" + c.id;
        let f = porR.get(r);
        if (f == null) {
          f = F.push({ n: bonito(c.forn), r, p: lugar(u), novo: 1 }) - 1;
          porR.set(r, f);
        }
        const q = { f, u, c: tipo(c.obj), v, fim, k, uf: c.uf, novo: 1 };
        K.push(q);
        porK.set(k, q);
        x = { ...c, f, u, c: q.c };
        novos++;
      }
      x.fonte = fonte;
      x.k = k;
      chegou = chegou.filter((y) => y.id != c.id);
      chegou.push(x);
    }
    return novos;
  };
  /* cena */
  const T = window.THREE,
    el = $("palco");
  let R,
    S,
    cam,
    G = null,
    W = 0,
    H = 0,
    yaw = 0.5,
    pit = 0.12,
    mix = 0,
    mexeu = 0,
    fogo = null;
  const SEG = 14,
    lab = [];
  const P3 = matchMedia("(color-gamut:p3)").matches,
    GL = {
      rgb: {
        esc: [
          [0.1215, 0.3605, 1],
          [0.0819, 0.4048, 1],
          [0.0345, 0.4458, 1],
          [0, 0.4843, 1],
          [0, 0.5207, 1],
          [0.0013, 0.5557, 1],
          [0.0038, 0.5912, 1],
          [0, 0.6303, 1],
          [0, 0.668, 0.9949],
          [0.0309, 0.704, 0.99],
          [0.0958, 0.7385, 0.9881],
          [0.1185, 0.7721, 0.991],
          [0.0987, 0.8052, 0.9998],
          [0.0667, 0.838, 1],
          [0.02, 0.8706, 1],
          [0, 0.9025, 1],
          [0, 0.9331, 1],
          [0.0588, 0.9619, 1],
          [0.194, 0.9834, 1],
          [0.3585, 0.9958, 1],
          [0.5056, 1, 1],
          [0.6347, 1, 1],
          [0.7446, 1, 1],
          [0.8339, 1, 1],
        ],
        lin: [0.0965, 0.3786, 1],
        par: [0.9333, 0.3961, 0.3216],
        novo: [1, 1, 1],
        un: [1, 1, 1],
        ouro: [
          [0.9488, 0.8776, 0.7073],
          [0.9403, 0.7838, 0.4647],
          [0.9256, 0.7093, 0.4738],
          [0.8498, 0.6894, 0.4575],
          [0.96, 0.8519, 0.4959],
        ],
        at: [0.9608, 0.6784, 0.2588],
        fundo: [
          [0.2392, 0.7059, 0.9176],
          [0.2392, 0.7059, 0.9176],
          [0.2392, 0.7059, 0.9176],
          [0.2392, 0.7059, 0.9176],
          [0.2392, 0.7059, 0.9176],
        ],
        neon: [
          [0.7882, 0.9529, 1.0],
          [0.7882, 0.9529, 1.0],
          [0.7882, 0.9529, 1.0],
          [0.7882, 0.9529, 1.0],
          [0.7882, 0.9529, 1.0],
        ],
        tipo: [
          [0.2275, 0.651, 0.9098],
          [0.0902, 0.651, 0.451],
          [0.7843, 0.4392, 0.1725],
          [0.7647, 0.8157, 0.8471],
          [0.9098, 0.8118, 0.5255],
        ],
      },
      p3: {
        esc: [
          [0.1413, 0.3095, 1],
          [0.1258, 0.3635, 1],
          [0.1148, 0.4111, 1],
          [0.1106, 0.4545, 1],
          [0.1159, 0.495, 1],
          [0.1318, 0.5336, 1],
          [0.1429, 0.5724, 1],
          [0.1336, 0.6152, 1],
          [0.1562, 0.6564, 1],
          [0.1904, 0.6953, 1],
          [0.2229, 0.732, 1],
          [0.2436, 0.7673, 1],
          [0.247, 0.8016, 1],
          [0.2483, 0.8356, 1],
          [0.2511, 0.8693, 1],
          [0.2577, 0.9022, 1],
          [0.2768, 0.9334, 1],
          [0.2925, 0.9635, 1],
          [0.3853, 0.9814, 1],
          [0.4813, 0.9934, 1],
          [0.5598, 1, 1],
          [0.6684, 1, 1],
          [0.7656, 1, 1],
          [0.8466, 1, 1],
        ],
        lin: [0.1378, 0.3381, 1],
        par: [0.8684, 0.4292, 0.3507],
        novo: [1, 1, 1],
        un: [1, 1, 1],
        ouro: [
          [0.9474, 0.8788, 0.6934],
          [0.9363, 0.784, 0.4385],
          [0.9178, 0.7077, 0.4507],
          [0.8446, 0.689, 0.4368],
          [0.959, 0.8532, 0.4692],
        ],
        at: [0.9188, 0.6903, 0.3415],
        fundo: [
          [0.3801, 0.6964, 0.8978],
          [0.3801, 0.6964, 0.8978],
          [0.3801, 0.6964, 0.8978],
          [0.3801, 0.6964, 0.8978],
          [0.3801, 0.6964, 0.8978],
        ],
        neon: [
          [0.8206, 0.9481, 0.9937],
          [0.8206, 0.9481, 0.9937],
          [0.8206, 0.9481, 0.9937],
          [0.8206, 0.9481, 0.9937],
          [0.8206, 0.9481, 0.9937],
        ],
        tipo: [
          [0.3533, 0.6423, 0.8877],
          [0.3029, 0.6414, 0.466],
          [0.7378, 0.4563, 0.2335],
          [0.774, 0.8141, 0.8437],
          [0.8934, 0.8153, 0.5621],
        ],
      },
    },
    PAL = GL[P3 ? "p3" : "rgb"],
    AZ9 = [0.345, 0.518, 0.804];
  PAL.at = [1, 0.62, 0.33];
  PAL.fundo = PAL.fundo.map(() => [0.4, 0.6, 0.92]);
  const vsP = `attribute vec4 cq;attribute vec3 ka;attribute vec4 og;uniform float cm,fx,so,cl,sf;uniform vec4 gv,gc;attribute vec3 b,k;attribute float z,o,t,i,y,zb,ob;uniform float m,h;uniform vec4 fl;uniform float ap,tt,sc,fv,rv;uniform vec3 fa,na,fb,nb;uniform float di,qf,qe,qa;varying vec3 ne;varying vec3 c;varying float a,q,g,w;void main(){float e=m*m*(3.-2.*m);vec3 b9=b;if(gc.z>0.){float h9=gc.w*fract(sin(dot(b.xy,vec2(12.98,78.2)))*437.5);vec2 g9=vec2(b.x-gc.x,gc.y-b.y);float u9=g9.x*gv.z-g9.y*gv.w,v9=g9.x*gv.w+g9.y*gv.z,z8=gc.z/(gc.z-v9*gv.y-h9*gv.x);b9.xy=vec2(gc.x+u9*z8,gc.y-(v9*gv.x-h9*gv.y)*z8);}vec3 p9=mix(position,b9,e);float vi9=0.;if(fx>0.){float s9=fract(tt/12.+og.w)/.26;if(s9<1.){vi9=sin(3.1416*s9);float q9=s9*s9*(3.-2.*s9);vec2 m9=(og.xy+b.xy)*.5,d9=b.xy-og.xy;m9=m9*.62+vec2(-d9.y,d9.x)*(.1+.2*fract(og.z*.37+cq.w*.13));vec2 c9=mix(mix(og.xy,m9,q9),mix(m9,b.xy,q9),q9);if(cl>.5){float q8=s9<.5?s9*2.:s9*2.-1.,g8=q8*q8*(3.-2.*q8);c9=s9<.5?vec2(mix(og.x,cq.x,q8),mix(og.y,cq.y,g8)):vec2(mix(cq.x,b.x,q8),mix(cq.y,b.y,g8));}p9.xy=mix(p9.xy,c9,fx);vi9*=fx;}}float cq9=y<=1.&&og.w<0.?clamp((sf-y*360.)/9.,0.,1.):0.;if(cq9>0.)p9.xy=mix(p9.xy,cq.xy,cq9*cq9);vec4 p=modelViewMatrix*vec4(p9,1.);w=y<=1.?y*rv:y;g=i==fl.x?fl.y:i==fl.z?fl.w:0.;q=t;bool fo=i==fl.x;ne=fo?na:nb;c=mix(cm>.5?mix(ka,k,e):k,fo?fa:fb,min(1.,g*2.6));a=max(mix(o,ob,e)*(1.-di*(1.-min(1.,g*4.))),g*(1.-e*ap));float fl2=0.;if(fv>0.){float k9=sc-y;fl2=k9>0.?exp(-k9*26.):smoothstep(-.008,0.,k9);fl2*=step(0.,sc)*(y<=1.&&og.w<0.?0.:1.);p.y+=fv*e*sin(tt*1.1+b.x*7.3+b.y*3.1)*.045;p.x+=fv*e*cos(tt*.8+b.x*5.1+b.y*6.7)*.02;c=mix(c,vec3(1.,.97,.9),fl2*.85);a=min(1.,a+fl2*.7);}if(qa>0.&&cq.w!=qf)a*=1.-.85*qa;if(so>=0.&&abs(og.z-so)>.5)a*=.1;if(cq9>0.){a*=1.-smoothstep(.82,1.,cq9);}else if(y<=1.&&og.w<0.)a*=step(-900.,sf)*smoothstep(-6.,0.,sf-y*360.);if(vi9>0.)c=mix(c,vec3(1.),vi9*.45);if(qe>0.&&cq.w==qf&&i!=qf){vec4 ce=modelViewMatrix*vec4(cq.xy,0.,1.);p.xy=mix(ce.xy,p.xy,mix(1.,cq.z,qe));}if(qe>0.&&cq.w==qf&&i==qf){float z9=fract(sin(dot(b.xy,vec2(12.9898,78.233)))*43758.5),k8=clamp(qe*1.7-z9*.7,0.,1.);p.y-=k8*k8*1.7;a*=1.-k8;}float re=t>.5&&t<1.5&&y>.5&&y<=1.?1.+.035*sin(tt*2.2)*ap*e:1.;gl_Position=projectionMatrix*p;gl_PointSize=max(2.2,mix(z,zb,e)*re*(1.+fl2*.75)*(1.+g*.8)*(1.+vi9*1.1)*h/-p.z);}`,
    fsP = `uniform vec3 at;uniform float nu,tt;varying vec3 ne;varying vec3 c;varying float a,q,g,w;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float lu=min(1.,g*2.6);vec4 lz=vec4(0.);if(lu>0.){float bo=smoothstep(1.,.72,d);if(q<.5){float co=smoothstep(.5,.44,d),bd=smoothstep(.075,0.,abs(d-.47)),ha=exp(-max(0.,d-.44)*6.)*bo;ha*=1.-co;lz=vec4(mix(c,ne,bd*.95)*max(co,bd)+ne*ha*.6,max(co,max(bd,ha*.35)));}else{float an=smoothstep(.13,.09,abs(d-.6)),mi=smoothstep(.27,.22,d),bd=max(smoothstep(.035,0.,abs(d-.71)),max(smoothstep(.035,0.,abs(d-.49)),smoothstep(.04,0.,abs(d-.25)))),ha=exp(-abs(d-.6)*7.)*bo+exp(-d*7.)*.8;float co=max(an,mi);ha*=1.-co;lz=vec4(mix(c,ne,bd*.95)*max(co,bd)+ne*ha*.5,max(co,max(bd,ha*.3)));}lz=min(lz,vec4(1.))*lu;}if(q>.5&&q<1.5){vec2 v=gl_PointCoord-.5;float x=atan(v.x,-v.y)/6.28318;x=x<0.?x+1.:x;float l=x<w?1.:.24,r=smoothstep(.17,.08,abs(d-.68)),k=smoothstep(.36,.24,d)*nu;if(w>1.5){l=1.;r=smoothstep(.12,.05,abs(d-.62));}vec3 u=x<w&&w>.5&&w<1.5?at:c;if(w<=.5&&w>.02)u*=.86;else if(w>.5&&w<=1.)u=mix(u,vec3(1.,.97,.86),.17+.17*sin(tt*2.2));float A=clamp(max(r*max(l,g),k)+pow(1.-d,2.)*.3*nu,0.,1.)*a;gl_FragColor=mix(vec4(mix(u,c,k)*A,A*.95),lz,lu);return;}float n=q<.5?smoothstep(.5,.34,d)*.85+pow(1.-d,2.)*.85:smoothstep(.12,.0,abs(d-.52))+smoothstep(.34,.2,d)*.95+pow(1.-d,2.)*.4;vec3 u=q<.5?mix(pow(c,vec3(2.1))*1.15,mix(c,vec3(1.),.22),smoothstep(.62,.3,d)):mix(c.r+c.g+c.b>2.9?vec3(.80,.82,.88):c,c,smoothstep(.2,.7,n));float A=clamp(n,0.,1.)*a;gl_FragColor=mix(vec4(u*A,A*(q>.5?.92:.7)),lz,lu);}`,
    vsL = `attribute vec3 b,k;attribute float o,s,i,w;uniform float m,pv;varying vec3 c;varying float a,t,j,f;uniform float ei;void main(){float e=m*m*(3.-2.*m);c=k;a=o<0.?-o*pv:o;t=s;j=w;f=i==ei?1.:0.;gl_Position=projectionMatrix*modelViewMatrix*vec4(mix(position,b,e),1.);}`,
    fsL = `uniform float tt,ep,lv,br;uniform vec3 nl;varying vec3 c;varying float a,t,j,f;void main(){float d=fract(t-tt*(.05+.05*fract(j*7.3))+j);float p=lv*smoothstep(.09,.0,abs(d-.5))*min(1.,a*3.+.05);float u=t-ep,q=f*(smoothstep(.16,.0,abs(u))*1.2+step(u,0.)*.85);float A=min(1.,(a+p*.5)*br+q);gl_FragColor=vec4(mix(mix(c,vec3(1.),p*.7),nl,min(1.,q*1.5))*A,A*.85);}`;
  const camadas = () => {
      const vf = F.map(() => 0);
      K.forEach((k) => {
        if (k.fim >= HOJE) vf[k.f] += k.v;
      });
      const o = F.map((_, i) => i).sort((a, b) => vf[b] - vf[a]),
        n = o.length;
      o.forEach((f, j) => {
        const r = 5.1 * Math.sqrt((j + 0.4) / n),
          a = j * 2.39996;
        F[f].b = [-7.2, r * Math.cos(a), r * Math.sin(a) * 1.05];
        if (j < 3) F[f].b = [-4.6, 2.6 - j * 2.6, 0];
      });
      U.forEach((u, j) => {
        const r = 3.7 * Math.sqrt((j + 0.4) / U.length),
          a = j * 2.39996 + 1;
        u.b = [7.2, r * Math.cos(a), r * Math.sin(a)];
      });
    },
    pc = (c) => [0, 3.6 - c * 1.8, 0];
  const lugar9 = () => {
      const vf = F.map(() => 0),
        vu = U.map(() => 0),
        de = F.map(() => new Map());
      K.forEach((k) => {
        if (k.fim < HOJE) return;
        vf[k.f] += k.v;
        vu[k.u] += k.v;
        de[k.f].set(k.u, (de[k.f].get(k.u) || 0) + k.v);
      });
      const fr = (x) => x - Math.floor(x),
        ac = (i, s) => fr(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453),
        nu = U.length;
      const cy = Math.cos(0.5),
        sy = Math.sin(0.5),
        mu = (x, y, z) => [x * cy + z * sy, y, z * cy - x * sy]; /* x para a direita e z para quem olha */
      const E = [],
        o = F.map((_, i) => i).sort((a, b) => vf[b] - vf[a]),
        tela = new Map(),
        poe = (f, x, y, z, R) => {
          F[f].p = mu(x, y, z);
          tela.set(f, [x, y]);
          E.push([x, y, R]);
        };
      o.slice(0, 3).forEach((f, i) =>
        poe(
          f,
          ...[
            [-3.1, 0.55, 0],
            [3.1, 0.45, -0.3],
            [0, -0.75, 0.8],
          ][i],
          RM * Math.sqrt(vf[f] / 1e6),
        ),
      );
      /* órgãos em volta, na direção de quem mais recebe deles */
      const di = U.map((_, u) => {
          let x = 0,
            y = 0;
          o.slice(0, 3).forEach((f) => {
            const v = de[f].get(u) || 0,
              t = tela.get(f);
            x += v * t[0];
            y += v * (t[1] - 0.2);
          });
          return Math.atan2(y + (ac(u, 6) - 0.5) * vu[u] * 1.3, x + (ac(u, 7) - 0.5) * vu[u] * 0.6);
        }),
        gd = U.map((_, i) => i).sort((a, b) => di[a] - di[b]),
        ps9 = gd.map((u) => 1 + 2.2 * Math.sqrt(vu[u] / Math.max(...vu))),
        st = ps9.reduce((a, b) => a + b, 0);
      let an = -Math.PI;
      gd.forEach((u, i) => {
        const w = (ps9[i] / st) * 2 * Math.PI,
          a = an + w / 2,
          q = i % 2 ? 0.86 : 1.04;
        an += w;
        U[u].p = mu(Math.cos(a) * 7.7 * q, Math.sin(a) * 4.25 * q, (ac(u, 8) - 0.5) * 4);
      });
      o.slice(3).forEach((f) => {
        const R = RM * Math.sqrt(vf[f] / 1e6);
        if (vf[f] >= 2.6e7) {
          for (let j = 0; j < 900; j++) {
            const a = ac(j, f) * 6.2832,
              d = 0.15 + 0.85 * Math.sqrt(ac(j, f + 0.5)),
              x = Math.cos(a) * d * 5.6,
              y = Math.sin(a) * d * 3;
            if (j == 899 || E.every((e) => Math.hypot(x - e[0], y - e[1]) > e[2] + R + 0.1)) {
              poe(f, x, y, (ac(j, f + 0.7) - 0.5) * 2.4, R);
              break;
            }
          }
          return;
        }
        let s = 0,
          c = [0, 0, 0];
        de[f].forEach((v, u) => {
          const w = Math.sqrt(v);
          s += w;
          c = c.map((x, z) => x + U[u].p[z] * w);
        });
        if (!s) return;
        const m = de[f].size,
          d = 0.35 + 0.95 * Math.cbrt(ac(f, 1)),
          y = 1 - 2 * ac(f, 2),
          a = ac(f, 3) * 6.2832,
          q = Math.sqrt(1 - y * y);
        c = c.map((x) => (x / s) * (m > 1 ? 0.9 : 0.97));
        F[f].p = [c[0] + Math.cos(a) * q * d, c[1] + y * d, c[2] + Math.sin(a) * q * d];
      });
    },
    monta = () => {
      lugar9();
      camadas();
      const E = new Map();
      K.forEach((k) => {
        const q = k.f + "|" + k.c + "|" + k.u;
        let e = E.get(q);
        if (!e) E.set(q, (e = { f: k.f, c: k.c, u: k.u, k: [], v: 0 }));
        e.k.push(k);
        if (k.fim >= HOJE) e.v += k.v;
      });
      const L = [...E.values()],
        fios = L.map((e) => Math.max(1, Math.min(22, Math.round(Math.pow(e.v / 2e7, 0.55))))),
        nf = fios.reduce((a, b) => a + b, 0),
        nv = nf * SEG * 2,
        A = (n) => new Float32Array(nv * n),
        pa = A(3),
        pb = A(3),
        s = A(1),
        i = A(1),
        w = A(1),
        o = A(1),
        k = A(3);
      let j = 0;
      L.forEach((e, x) => {
        e.i = x;
        e.a = j;
        const P = F[e.f].p,
          Q = U[e.u].p,
          Pb = F[e.f].b,
          Qb = U[e.u].b,
          C = pc(e.c),
          dd = Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]);
        for (let q = 0; q < fios[x]; q++) {
          const an = q * 2.4,
            ra = q ? 0.05 * Math.sqrt(q) : 0,
            jt = [Math.cos(an) * ra, Math.sin(an) * ra, Math.sin(an * 1.7) * ra],
            M = [(P[0] + Q[0]) / 2 + jt[0] * 3, (P[1] + Q[1]) / 2 + dd * 0.14 + jt[1] * 3, (P[2] + Q[2]) / 2 + jt[2] * 3],
            ph = (x * 0.137 + q * 0.31) % 1;
          const pt = (t) => {
            const a = (1 - t) * (1 - t),
              b = 2 * t * (1 - t),
              c = t * t,
              h = t < 0.5 ? t * 2 : t * 2 - 1,
              g = h * h * (3 - 2 * h),
              X = t < 0.5 ? Pb : C,
              Y = t < 0.5 ? C : Qb;
            return [
              [0, 1, 2].map((z) => a * P[z] + b * M[z] + c * Q[z]),
              [X[0] + (Y[0] - X[0]) * h, X[1] + (Y[1] - X[1]) * g + jt[1] * 1.6, X[2] + (Y[2] - X[2]) * g + jt[2] * 1.6],
            ];
          };
          let an0 = pt(0);
          for (let z = 0; z < SEG; z++) {
            const p1 = pt((z + 1) / SEG);
            [
              [an0, z / SEG],
              [p1, (z + 1) / SEG],
            ].forEach(([p, t]) => {
              pa.set(p[0], j * 3);
              pb.set(p[1], j * 3);
              s[j] = t;
              i[j] = x;
              w[j] = ph;
              j++;
            });
            an0 = p1;
          }
        }
        e.n = j - e.a;
      });
      if (G)
        [G.l, G.p, ...G.hl].forEach((q) => {
          S.remove(q);
          q.geometry.dispose();
        });
      const gl = new T.BufferGeometry(),
        at = (g, n, a, z) => g.setAttribute(n, new T.BufferAttribute(a, z));
      at(gl, "position", pa, 3);
      at(gl, "b", pb, 3);
      at(gl, "s", s, 1);
      at(gl, "i", i, 1);
      at(gl, "w", w, 1);
      at(gl, "o", o, 1);
      at(gl, "k", k, 3);
      const l = new T.LineSegments(gl, matL);
      l.frustumCulled = false;
      const no = [
          ...F.map((f, q) => ({ t: 0, q, p: f.p, b: f.b, n: f.n })),
          ...U.map((u, q) => ({ t: 1, q, p: u.p, b: u.b, n: u.n })),
          ...CA.map((n, q) => ({ t: 2, q, p: pc(q), b: pc(q), n })),
        ],
        n = no.length,
        gp = new T.BufferGeometry();
      at(gp, "position", new Float32Array(no.flatMap((x) => x.p)), 3);
      at(gp, "b", new Float32Array(no.flatMap((x) => x.b)), 3);
      at(gp, "z", new Float32Array(n), 1);
      at(gp, "o", new Float32Array(n), 1);
      at(gp, "t", new Float32Array(no.map((x) => x.t)), 1);
      at(gp, "i", new Float32Array(no.map((_, q) => q)), 1);
      at(gp, "k", new Float32Array(n * 3), 3);
      ["y", "zb", "ob"].forEach((q) => at(gp, q, new Float32Array(n), 1));
      const p = new T.Points(gp, matP);
      p.frustumCulled = false;
      const hl = Array.from({ length: 12 }, (_, q) => {
        const h = new T.BufferGeometry();
        ["position", "b", "s", "i"].forEach((z) => h.setAttribute(z, gl.attributes[z]));
        const m = new T.LineSegments(h, matH[q]);
        m.frustumCulled = false;
        m.visible = false;
        return m;
      });
      S.add(l, p, ...hl);
      G = { l, p, hl, L, no, E };
      $("nomes").innerHTML = [...U.map((u) => u.n), ...F.slice(0, 400).map((f) => f.n)].map((x) => `<option value="${esc(x)}">`).join("");
    };
  const RM = 0.0185;
  let matL,
    matP,
    matC,
    matH = [];
  /* estado: seleção e tempo */
  let vis = "rede",
    dU = [],
    vc = [],
    tF = [],
    tot = 0,
    vF = [],
    vU = [],
    cU = [],
    nK = 0;
  let nU = [],
    gF = [],
    rk = "v";
  const ordF = (a) => a.map((_, i) => i).sort((x, y) => a[y] - a[x] || vF[y] - vF[x]);
  const saiu = () => {
    const p = (Date.parse(D.pos) - D0) / DIA,
      l = K.filter((k) => k.fim > p && k.fim < HOJE);
    return { n: l.length, v: l.reduce((a, k) => a + k.v, 0) };
  };
  const conta = () => {
    const L = limite();
    nU = U.map(() => 0);
    K.forEach((k) => {
      if (k.fim >= L && k.fim >= HOJE) nU[k.u]++;
    });
    vF = F.map(() => 0);
    vU = U.map(() => 0);
    cU = U.map(() => 0);
    tot = 0;
    nK = 0;
    const po = F.map(() => [0, 0, 0, 0, 0]);
    K.forEach((k) => {
      if (k.fim < HOJE) return;
      po[k.f][k.c] += k.v;
      cU[k.u] += k.v;
      if (k.fim >= L) {
        vF[k.f] += k.v;
        vU[k.u] += k.v;
        tot += k.v;
        nK++;
      }
    });
    tF = po.map((a) => a.indexOf(Math.max(...a)));
    const m = U.map(() => ({}));
    K.forEach((k) => {
      if (k.fim >= L && k.fim >= HOJE) m[k.u][k.f] = (m[k.u][k.f] || 0) + k.v;
    });
    const v9 = U.map(() => 0);
    K.forEach((k) => {
      if (k.fim >= HOJE && k.fim >= L && k.fim <= HOJE + 90) v9[k.u] += k.v;
    });
    const vj = U.map(() => new Map());
    K.forEach((k) => {
      if (k.fim >= HOJE && k.fim >= L && k.fim <= HOJE + 90) vj[k.u].set(k.f, (vj[k.u].get(k.f) || 0) + k.v);
    });
    dU = m.map((o, u) => {
      let f = -1,
        v = 0;
      for (const q in o)
        if (o[q] > v) {
          v = o[q];
          f = +q;
        }
      let f2 = -1,
        w = 0;
      for (const q in o)
        if (+q != f && o[q] > w) {
          w = o[q];
          f2 = +q;
        }
      return {
        j: v / vU[u] > 0.5 ? vj[u].get(f) || 0 : 0,
        f2,
        p2: v ? w / vU[u] : 0,
        q: v ? v9[u] / vU[u] : 0,
        f,
        p: v ? v / vU[u] : 0,
        n: nU[u],
        h: v ? Object.values(o).reduce((a, x) => a + (x / vU[u]) ** 2, 0) * 1e4 : 0,
      };
    });
    gF = F.map(() => 0);
    m.forEach((o) => {
      for (const q in o) gF[q]++;
    });
    {
      const t = {},
        L = limite();
      K.forEach((k) => {
        if (k.fim < HOJE || k.fim < L) return;
        ((t[k.u] ||= {})[k.c] ||= [0, 0])[k.f == dU[k.u].f ? 0 : 1] += k.v;
      });
      dU.forEach((d, u) => {
        if (d.p) d.alt = Object.values(t[u] || {}).reduce((a, [x, y]) => a + Math.min(x, y), 0) / (d.p * vU[u]);
      });
    }
    vc = K.filter((k) => k.fim >= HOJE && k.fim <= HOJE + jan).sort((a, b) => b.v - a.v);
  };
  const pinta = () => {
    if (!G) return;
    const d5 = !sel && rk == "a" ? discreto() : -1,
      l5 = new Set(),
      gelo = [0.62, 0.9, 1];
    if (d5 >= 0)
      G.L.forEach((e) => {
        if (e.f == d5 && e.k.some((k) => k.fim >= limite())) l5.add(e.u);
      });
    const L = limite(),
      lo = G.l.geometry.attributes.o,
      lk = G.l.geometry.attributes.k,
      cS = PAL.par,
      cM = PAL.un,
      liga = new Set();
    G.L.forEach((e) => {
      let v = 0;
      e.k.forEach((k) => {
        if (k.fim >= L) v += k.v;
      });
      e.on = v;
      const eh = sel && (sel.t ? e.u == sel.q : e.f == sel.q);
      if (eh && v) {
        liga.add("0|" + e.f);
        liga.add("1|" + e.u);
        liga.add("2|" + e.c);
      }
      const o = !v ? 0 : sel ? (eh ? 0.75 : 0.018) : d5 >= 0 ? (e.f == d5 ? 0.85 : 0.028) : Math.min(0.5, 0.1 + Math.pow(v, 0.22) * 0.0042),
        c = e.f == d5 ? gelo : eh && !sel.t ? cS : PAL.tipo[e.c];
      for (let j = e.a; j < e.a + e.n; j++) {
        lo.array[j] = o;
        lk.array[j * 3] = c[0];
        lk.array[j * 3 + 1] = c[1];
        lk.array[j * 3 + 2] = c[2];
      }
    });
    lo.needsUpdate = lk.needsUpdate = true;
    const g = G.p.geometry.attributes,
      cE = (q) => PAL.tipo[tF[q] || 0];
    G.no.forEach((x, i) => {
      const v = x.t == 0 ? vF[x.q] : x.t == 1 ? vU[x.q] : 1,
        s = sel && sel.t == x.t && sel.q == x.q,
        li = liga.has(x.t + "|" + x.q);
      g.z.array[i] =
        x.t == 0
          ? rk == "a"
            ? x.q == d5
              ? 1.7
              : 0.1 + gF[x.q] * 0.03
            : Math.max(0.13, Math.min(1.5, 0.1 + Math.pow(v, 0.3) * 0.00142))
          : x.t == 1
            ? Math.max(0.52, Math.min(1.5, 0.46 + Math.pow(cU[x.q], 0.25) * 0.0036))
            : 0.7;
      g.o.array[i] = !v
        ? x.t == 1
          ? 0.25
          : 0
        : d5 >= 0
          ? x.t == 0
            ? x.q == d5
              ? 1
              : 0.3
            : x.t == 1
              ? l5.has(x.q)
                ? 1
                : 0.25
              : 1
          : !sel || s || li
            ? 1
            : 0.13;
      g.y.array[i] = 2;
      const c = x.t == 0 && x.q == d5 ? gelo : s && !x.t ? cS : x.t == 2 ? PAL.tipo[x.q] : x.t ? cM : cE(x.q);
      g.k.array.set(c, i * 3);
    });
    nuvem9();
    if (rk != "a" && !sel)
      G.no.forEach((x, i) => {
        if (x.t == 1) g.z.array[i] *= 0.72;
        else if (!x.t) {
          if (mo9.has(x.q)) g.o.array[i] = 0;
          else g.z.array[i] = Math.max(0.075, g.z.array[i] * 0.42);
        }
      });
    g.z.needsUpdate = g.o.needsUpdate = g.k.needsUpdate = true;
    if (!(alvo != B && chapa() && CP && !calmo)) segundo();
    /* rótulos */ lab.forEach((l) => l.e.remove());
    lab.length = 0;
    const q = [];
    if (sel) {
      q.push([sel.t, sel.q, sel.t ? "" : "p", 9]);
      if (sel.t)
        G.L.filter((e) => e.u == sel.q && e.on)
          .sort((a, b) => b.on - a.on)
          .slice(0, 5)
          .forEach((e) => q.push([0, e.f, "", 5, F[e.f].n.split(" ").slice(0, 2).join(" ")]));
      else {
        const s9 = {};
        K.forEach((k) => {
          if (k.f == sel.q && k.fim >= limite()) s9[k.u] = (s9[k.u] || 0) + k.v;
        });
        Object.entries(s9)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .forEach(([u, v], j) => q.push([1, +u, "u", 6 - j / 10, `${U[u].n}, ${pct(v / vU[u])}`]));
      }
    } else {
      ordF(rk == "a" ? gF : vF)
        .slice(0, rk == "a" ? 2 : 3)
        .forEach((i) =>
          q.push([0, i, "", i == d5 ? 9.4 : 8, rk == "a" ? `${F[i].n.split(" ")[0]}, ${gF[i]} órgãos` : `${F[i].n}, ${pct(vF[i] / tot)}`]),
        );
      U.map((_, i) => i)
        .sort((a, b) => vU[b] - vU[a])
        .slice(0, rk == "a" ? 6 : 10)
        .forEach((i, j) => cU[i] && q.push([1, i, "u", 5 - j / 50]));
    }
    CA.forEach((_, i) => q.push([2, i, "", 7]));
    const vi = new Set();
    q.forEach(([t, i, c, p, x]) => {
      const id = t + "|" + i;
      if (vi.has(id)) return;
      vi.add(id);
      rotulo(t, i, c, p, x);
    });
  };
  const M0 = new Date(D0 + HOJE * DIA),
    MES = Array.from({ length: 13 }, (_, i) => {
      const t = new Date(Date.UTC(M0.getUTCFullYear(), M0.getUTCMonth() + i, 1));
      return [t.getUTCFullYear(), t.getUTCMonth()];
    }),
    HZ = 360,
    raio = (k) => Math.max(0, Math.ceil((k.fim - HOJE) / 5) - 1),
    meio = () => {
      const t = $("vt");
      if (t && ia9) {
        t.innerHTML = `${br(vc.filter((k) => D.ia[k.k] > 50 && k.fim <= HOJE + 90).length)}<small>podem não renovar<br>em 90 dias</small>`;
        return;
      }
      if (t && per != null) {
        const n = +per.slice(1),
          l = K.filter((k) => k.fim >= HOJE && k.fim <= HOJE + HZ && (per[0] == "b" ? raio(k) == n : lugarDia(k.fim - HOJE)[0] == n));
        t.innerHTML = `${mi(l.reduce((a, k) => a + k.v, 0))}<small>${pl(l.length, "contrato")}</small>`;
        return;
      }
      if (t) {
        const v = vc.reduce((a, k) => a + k.v, 0);
        t.innerHTML = `${mi(v)}<small>em ${jan} dias</small>`;
      }
    },
    lugarDia = (d) => {
      const t = new Date(D0 + (HOJE + d) * DIA);
      return [(t.getUTCFullYear() - MES[0][0]) * 12 + t.getUTCMonth() - MES[0][1], t.getUTCDate()];
    };
  let foc = [0, 0, 0, 1],
    apg = 0; /* mapa: onde fica quem compra */
  const MP = D.mapa,
    LOC = new Map(),
    CAPI = {};
  Object.entries(MP.u).forEach(([i, g]) => g.split(" ").forEach((x) => LOC.set(x, +i)));
  MP.c.slice(0, 27).forEach((c, i) => (CAPI[c[2]] = i));
  const cid9 = (k) => LOC.get(k.k.split("-")[0]) ?? CAPI[k.uf] ?? CAPI.DF,
    nomeUF = (u) => (u == "DF" ? "Brasília" : MP.e[u][0]);
  let uf9 = null,
    met = "v",
    metA = true,
    metT = 0,
    TR = [],
    M9 = null;
  const porUF = () => {
    const m = {};
    let v = 0,
      n = 0;
    Object.keys(MP.e).forEach((u) => (m[u] = { u, v: 0, n: 0, c: new Set(), g: new Set(), f: new Set() }));
    K.forEach((k) => {
      if (k.fim < HOJE) return;
      const c = cid9(k),
        o = m[MP.c[c][2]];
      o.v += k.v;
      o.n++;
      o.c.add(c);
      o.g.add(k.k.split("-")[0]);
      o.f.add(k.f);
      v += k.v;
      n++;
    });
    Object.values(m).forEach((o) => {
      o.pv = o.v / v;
      o.pn = o.n / n;
    });
    return m;
  };
  const px1 = (p) => (p > 0 && p < 0.001 ? "menos de 0,1%" : br(p * 100, 1) + "%"),
    pc1 = (p) => (p > 0 && p < 0.1 ? (p < 0.001 ? "menos de 0,1%" : br(p * 100, 1) + "%") : pct(p));
  const legM9 = () => {
    if (document.body.dataset.v == "mapa")
      $("leg").innerHTML = `<span><i class="p9"></i>1 ponto: ${
        met == "v"
          ? `cerca de ${((x) => x.replace(",0", ""))(
              mi(
                tot /
                  Math.max(
                    1,
                    K.reduce((a, k) => a + (k.fim >= HOJE), 0),
                  ),
              ),
            )}`
          : "1 contrato"
      }</span><span>menor parte<i class="ec9"></i>maior parte</span><span><i class="arc"></i>da sede do órgão, em Brasília, a quem compra</span>`;
  };
  const metrica = (x) => {
    met = x;
    [...$("mt").children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.t == x));
    legM9();
  };
  const EST = new Set(["Serpro", "Dataprev", "Telebras"]),
    est9 = (f) => EST.has(F[f].n);
  let pq9 = 0;
  let QF = [],
    QT = 0,
    QK = "",
    QN = null;
  const queda = (q) => {
    const qd = $("qd"),
      c = $("q9"),
      lin = $("ql"),
      lim = () => {
        if (!QK) return;
        QK = "";
        matC.uniforms.qa.value = matC.uniforms.qe.value = 0;
        c.className = "";
        lin.setAttribute("class", "");
        $("palco").classList.remove("cena9");
        qd.querySelectorAll("[data-u]").forEach((b) => {
          b.classList.remove("vai", "cai");
          b.classList.toggle("fora", !!foco && !foco.u.has(+b.dataset.u));
        });
        qd.querySelectorAll(".f1").forEach((e) => e.setAttribute("stroke-dasharray", e.dataset.q + " 200"));
        qd.querySelectorAll(".fr").forEach((e) => e.classList.remove("ap"));
      };
    if (!c || !QF.length) return;
    const esc9 =
      foco && foco.a[0] == "f" ? QF.filter((o) => "f" + o.f == foco.a) : foco || pq9 != 1 ? [] : QF.filter((o) => o.v > 1e8).slice(0, 3);
    if (!esc9.length || mix < 1 || (calmo && !rodando && !QK) || qd.querySelector("[data-u]:hover")) {
      lim();
      QT = 0;
      return;
    }
    if (rodando) QT += Math.min(q, 80);
    const R0 = foco ? 0 : 400,
      S0 = 6600,
      t = (QT % (R0 + S0 * esc9.length)) - R0;
    if (t < 0) {
      lim();
      return;
    }
    const n = Math.floor(t / S0),
      o = esc9[n],
      x = t - n * S0;
    if (x > 6200) {
      lim();
      return;
    }
    if (QK !== "k" + o.f) {
      lim();
      QK = "k" + o.f;
      const u = new Set(o.l.map((d) => d.i)),
        f1 = (v) => v.toFixed(1),
        mx = Math.max(...o.l.map((d) => d.p * d.v));
      $("palco").classList.add("cena9");
      QN = { x: o.x, y: o.y, r: o.r };
      qd.querySelectorAll(".fr").forEach((e) => e.classList.toggle("ap", +e.dataset.fr != o.f));
      qd.querySelectorAll("[data-u]").forEach((b) => {
        const s = u.has(+b.dataset.u);
        b.classList.toggle("vai", s);
        b.classList.toggle("fora", !s);
      });
      lin.innerHTML =
        o.l
          .map((d) => {
            const cx = QN.x + (d.x - QN.x) * 0.42,
              cy = d.y + (QN.y - d.y) * 0.12,
              a = Math.atan2(cy - d.y, cx - d.x),
              ex = d.x + Math.cos(a) * (d.r + 4),
              ey = d.y + Math.sin(a) * (d.r + 4),
              p = `M${f1(QN.x)} ${f1(QN.y)}Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}`,
              w = 1.6 + 4.4 * Math.sqrt((d.p * d.v) / mx);
            return `<path class="l1" pathLength="100" d="${p}" style="stroke-width:${f1(w)}"/><path class="l2" d="${p}" style="stroke-width:${f1(Math.max(1.6, w * 0.55))}"/>`;
          })
          .join("") +
        `<g class="nf" transform="translate(${f1(QN.x)} ${f1(QN.y)})"><circle class="n0" r="${QN.r + 7}"/><circle class="n1" r="${QN.r}"/></g>`;
      if (!foco && pq9 == 1) {
        const q = o.l.length;
        $("ti").textContent = `Se ${ar(F[o.f].n)} parar, ${pl(q, "órgão")} ${q > 1 ? "ficam" : "fica"} com ${mi(o.v)} em contratos parados`;
        const z = $("nu").querySelector("b");
        if (z) z.textContent = pct(o.v / tot);
      }
      c.innerHTML = `<b></b><p></p>`;
      c.className = "on";
      matC.uniforms.qf.value = o.f;
    }
    const parou = x > 2000,
      k = parou ? "cort" : "liga";
    if (lin.getAttribute("class") !== k) {
      lin.setAttribute("class", k);
      const nm = ar(F[o.f].n);
      c.firstChild.textContent = parou ? `Se ${nm} parar` : F[o.f].n;
      qd.querySelectorAll(".vai").forEach((b) => b.classList.toggle("cai", parou));
    }
    const lz = (a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))),
      su = (k) => k * k * (3 - 2 * k),
      e = su(lz(2150, 3700)) * (1 - su(lz(5600, 6200)));
    lin.style.setProperty("--d", (100 - 100 * su(lz(150, 1100))).toFixed(1));
    matC.uniforms.qe.value = e;
    matC.uniforms.qa.value = su(lz(0, 500)) * (1 - su(lz(5700, 6200)));
    const quem = o.l.length > 1 ? `${o.l.length} órgãos` : U[o.l[0].i].n,
      tx = parou
        ? `${quem} com ${mi(o.v)} em contratos parados`
        : `${est9(o.f) ? "estatal, com mais" : "mais"} da metade do valor de ${quem}`;
    if (c.lastChild.textContent !== tx) c.lastChild.textContent = tx;
    o.l.forEach((d) => {
      const b = qd.querySelector(`.b8[data-u="${d.i}"] .f1`);
      if (b) b.setAttribute("stroke-dasharray", (d.p * 100 * (1 - e)).toFixed(1) + " 200");
    });
  };
  const grande9 = () => innerWidth >= 1500 && innerHeight >= 880,
    curto9 = (n) => {
      const p = n.split(" ");
      return p[0].length > 3 ? p[0] : p.slice(0, 2).join(" ");
    };
  let UN = 1,
    UNt = 1,
    cx9 = { k: "" },
    cxs = new Map();
  /* unidade: o menor valor redondo que ainda deixa os pontos separados */
  const unid9 = (A) => {
      const mb = A.w < 500,
        ry = mb ? Math.min(A.h / 2 - 26, (A.w / 2) * 1.2) : A.h / 2 - 32,
        rx = mb ? A.w / 2 - 14 : Math.min(A.w / 2 - 118, ry * 1.62),
        t = K.reduce((a, k) => a + (k.fim >= HOJE && k.fim >= limite() ? k.v : 0), 0);
      UN = [1, 2, 5, 10].find((u) => ((rx / ry > 1.25 ? 0.46 : 0.4) * rx * ry * Math.PI) / (t / 1e6 / u) > (mb ? 5 : 6)) || 10;
    },
    /* pontos por contrato, com o arredondamento acumulado; o mesmo ponto serve às três formas */
    pontos9 = () => {
      const L = K.filter((k) => k.fim >= HOJE && k.fim >= limite()),
        ch = [UN, HOJE, L.length].join();
      if (cx9.k == ch) return cx9;
      if (cxs.has(ch)) return (cx9 = cxs.get(ch));
      const ps = [],
        por = new Map(),
        N = new Map();
      L.forEach((k) => {
        (por.get(k.f) || por.set(k.f, []).get(k.f)).push(k);
      });
      let sb = 0;
      const so = (l) => l.reduce((q, k) => q + k.v, 0);
      [...por]
        .sort((a, b) => so(b[1]) - so(a[1]))
        .forEach(([f, l]) => {
          const n0 = ps.length;
          l.sort((a, b) => b.v - a.v).forEach((k) => {
            sb += k.v / 1e6 / UN;
            const n = Math.round(sb);
            sb -= n;
            for (let i = 0; i < n; i++) ps.push(i ? { f, u: k.u, c: k.c, v: 0, fim: k.fim } : k);
          });
          N.set(f, ps.length - n0);
        });
      if (cxs.size > 8) cxs.clear();
      cxs.set(ch, (cx9 = { k: ch, ps, N }));
      return cx9;
    };
  /* camadas: órgão, tipo de serviço e fornecedor, com faixas proporcionais ao valor */
  const colunas = (A, px) => {
      const mb = A.w < 500,
        L = K.filter((k) => k.fim >= HOJE && k.fim >= limite()),
        f1 = (v) => v.toFixed(1),
        fz = mb ? 12 : grande9() ? 16 : 14,
        tt9 = L.reduce((a, k) => a + k.v, 0);
      if (!tt9) return;
      unid9(A);
      const { ps, N } = pontos9();
      const xL = A.x + (mb ? 86 : 134),
        xM = A.x + A.w * (mb ? 0.46 : 0.42),
        xR = A.x + A.w * (mb ? 0.63 : 0.6),
        wR = A.x + A.w - (mb ? 4 : 14) - xR,
        y0 = A.y + 30,
        y1 = A.y + A.h - 8,
        HT = y1 - y0;
      const tp = [...N].slice(0, 8).map((x) => x[0]),
        li = new Map(tp.map((f, i) => [f, i])),
        R = tp.length + 1,
        rh = HT / R,
        lb = mb ? 16 : fz * 1.45,
        bh = rh - lb - (mb ? 5 : 9),
        gr = Array.from({ length: R }, () => []);
      ps.forEach((k) => gr[li.get(k.f) ?? R - 1].push(k));
      const es = Math.min(4, ...gr.filter((g) => g.length).map((g) => Math.sqrt((wR * bh) / g.length) * 0.965)),
        nr = Math.max(1, Math.floor(bh / es)),
        pos = new Map();
      gr.forEach((g, i) =>
        g
          .sort((a, b) => a.c - b.c || a.u - b.u)
          .forEach((k, j) => pos.set(k, [xR + (Math.floor(j / nr) + 0.5) * es, y0 + i * rh + lb + ((j % nr) + 0.5) * es])),
      );
      /* faixas */
      const vu = U.map(() => 0),
        vc9 = [0, 0, 0, 0, 0],
        uc = new Map(),
        cr = new Map();
      L.forEach((k) => {
        vu[k.u] += k.v;
        vc9[k.c] += k.v;
        const a = k.u + "|" + k.c,
          b = k.c + "|" + (li.get(k.f) ?? R - 1);
        uc.set(a, (uc.get(a) || 0) + k.v);
        cr.set(b, (cr.get(b) || 0) + k.v);
      });
      const O = vu
          .map((v, u) => ({ u, v }))
          .filter((o) => o.v)
          .sort((a, b) => b.v - a.v),
        vo = mb ? 2 : 3,
        eO = (HT - vo * (O.length - 1) - O.length * 2) / tt9,
        vt = mb ? 12 : 20,
        C5 = [0, 1, 2, 3, 4].filter((c) => vc9[c]),
        eT = (HT * 0.86 - vt * (C5.length - 1) - C5.length * 3) / tt9;
      let y = y0;
      O.forEach((o) => {
        o.y = y;
        o.h = 2 + o.v * eO;
        y += o.h + vo;
      });
      y = y0 + HT * 0.07;
      const Ty = new Map();
      C5.forEach((c) => {
        const h = 3 + vc9[c] * eT;
        Ty.set(c, { y, h });
        y += h + vt;
      });
      const deU = new Map(O.map((o) => [o.u, o])),
        en = new Map(),
        ac = new Map(C5.map((c) => [c, 0])),
        fit = [];
      O.forEach((o) => {
        let a = 0;
        C5.forEach((c) => {
          const v = uc.get(o.u + "|" + c);
          if (!v) return;
          const t = Ty.get(c),
            q = { a: o.y + a, ha: (v / o.v) * o.h, b: t.y + ac.get(c), hb: (v / vc9[c]) * t.h };
          a += q.ha;
          ac.set(c, ac.get(c) + q.hb);
          en.set(o.u + "|" + c, q);
          fit.push([xL + 5, q.a, q.ha, xM - 4, q.b, q.hb, c, "u" + o.u]);
        });
      });
      const sa = new Map(C5.map((c) => [c, 0])),
        vr = gr.map((_, i) => C5.reduce((a, c) => a + (cr.get(c + "|" + i) || 0), 0));
      gr.forEach((_, i) => {
        let a = 0;
        C5.forEach((c) => {
          const v = cr.get(c + "|" + i);
          if (!v) return;
          const t = Ty.get(c),
            hb = (v / vc9[c]) * t.h,
            ha = (v / vr[i]) * bh;
          fit.push([xM + 4, t.y + sa.get(c), hb, xR - 7, y0 + i * rh + lb + a, ha, c, i < R - 1 ? "f" + tp[i] : ""]);
          sa.set(c, sa.get(c) + hb);
          a += ha;
        });
      });
      const n = ps.length,
        ge = new T.BufferGeometry(),
        A3 = (q, f, z) => {
          const L0 = ps,
            m9 = new Float32Array(L0.length * z);
          for (let i = 0; i < L0.length; i++) {
            const v = f(L0[i], i);
            for (let j = 0; j < z; j++) m9[i * z + j] = v[j];
          }
          ge.setAttribute(q, new T.BufferAttribute(m9, z));
        },
        frac = (x) => x - Math.floor(x),
        al = (i) => frac(Math.sin(i * 78.233) * 43758.5453);
      A3("position", (k) => F[k.f].p, 3);
      A3("b", (k) => mundo(...pos.get(k)), 3);
      A3("k", (k) => PAL.tipo[k.c], 3);
      A3("z", () => [0.05], 1);
      A3("zb", () => [Math.max(1.6, Math.min(4.4, es * 1.18)) * px], 1);
      A3("o", () => [0], 1);
      A3("ob", () => [1], 1);
      A3("t", () => [0], 1);
      A3("i", () => [-9], 1);
      A3("y", () => [3], 1);
      A3(
        "cq",
        (k, i) => {
          const q = en.get(k.u + "|" + k.c),
            w = mundo(xM, q.b + q.hb * al(i));
          return [w[0], w[1], 1, k.f];
        },
        4,
      );
      A3(
        "og",
        (k, i) => {
          const q = en.get(k.u + "|" + k.c),
            w = mundo(xL, q.a + q.ha * al(i));
          return [w[0], w[1], k.u, frac(k.u * 0.618034 + k.f * 0.381966 + al(i) * 0.42)];
        },
        4,
      );
      if (CP) {
        S.remove(CP);
        CP.geometry.dispose();
      }
      CP = new T.Points(ge, matC);
      CP.frustumCulled = false;
      S.add(CP);
      liga9(ps);
      let ul = -99;
      const fx = ([x0, a, ha, x1, b, hb, c, d]) => {
          const m = f1((x0 + x1) / 2),
            h = Math.max(0.5, ha),
            g = Math.max(0.5, hb);
          return `<path class="fi" data-l="${d}" style="fill:var(--t${c})" d="M${f1(x0)} ${f1(a)}C${m} ${f1(a)} ${m} ${f1(b)} ${f1(x1)} ${f1(b)}V${f1(b + g)}C${m} ${f1(b + g)} ${m} ${f1(a + h)} ${f1(x0)} ${f1(a + h)}Z"/>`;
        },
        cab = (x, t, d = "") => `<em class="ch9" style="left:${f1(x)}px;top:${f1(A.y + 9)}px;${d}">${t}</em>`;
      $("qd").innerHTML =
        `<svg class="fu" width="${W}" height="${H}">${fit.map(fx).join("")}${O.map((o) => `<path class="fa" data-fu="${o.u}" d="M${xL} ${f1(o.y)}V${f1(o.y + o.h)}"/>`).join("")}${C5.map(
          (c) => {
            const t = Ty.get(c);
            return `<path class="ft" style="stroke:var(--t${c})" d="M${f1(xM)} ${f1(t.y)}V${f1(t.y + t.h)}"/>`;
          },
        ).join(
          "",
        )}${tp.map((f, i) => `<rect class="fm" data-ff="${f}" x="${f1(xR - 4)}" y="${f1(y0 + i * rh)}" width="${f1(wR + 6)}" height="${f1(rh - 4)}" rx="8"/>`).join("")}</svg>` +
        cab(xL - 8, "Órgãos", "transform:translate(-100%,-50%)") +
        cab(xM, mb ? "Serviço" : "Tipo de serviço", "transform:translate(-50%,-50%)") +
        cab(xR, "Fornecedores") +
        O.map((o) => {
          const m = o.y + o.h / 2;
          if (m - ul < fz * 1.2) return "";
          ul = m;
          return `<em class="fo" data-fu="${o.u}" style="right:${f1(W - xL + 10)}px;top:${f1(m)}px;font-size:${fz}px">${esc((mb ? curta9 : (x) => x)(U[o.u].n.replace("Desenvolvimento", "Desenv.")))}</em>`;
        }).join("") +
        C5.map((c) => {
          const t = Ty.get(c);
          return `<em class="fo tp9" style="left:${f1(xM + (mb ? 0 : 12))}px;top:${f1(mb ? t.y - 7 : t.y + t.h / 2)}px;font-size:${fz}px${mb ? ";transform:translate(-50%,-50%)" : ""}">${CA[c].split(" ")[0]}${mb ? "" : ` <b>${pct(vc9[c] / tt9)}</b>`}</em>`;
        }).join("") +
        gr
          .map((g, i) => {
            const v = vr[i],
              f = tp[i],
              nm = i < R - 1 ? curto9(F[f].n) : `Outros ${br(vF.filter((x) => x).length - tp.length)}`;
            return `<div class="fr ln9"${i < R - 1 ? ` data-fr="${f}"` : ""} style="left:${f1(xR)}px;top:${f1(y0 + i * rh + lb / 2)}px;font-size:${fz}px"><b>${esc(nm)}</b> ${px1(v / tt9)}</div>`;
          })
          .join("");
      marca9();
      if (UN != UNt) {
        UNt = UN;
        texto();
      }
    },
    curta9 = (t) => (t.length > 12 ? t.split(" ")[0] + (t.startsWith("Desenv.") ? " " + t.split(" ")[1].slice(0, 4) + "." : "") : t);
  /* pontos por fornecedor */
  let CN = null,
    matN = null,
    BO = [],
    mo9 = new Set(),
    cn9 = "";
  const nuvem9 = () => {
    if (!G || !W || !H || !T) return;
    const A = area();
    if (!A || A.w < 50 || A.h < 50) return;
    unid9(A);
    const { ps, N, k: ch } = pontos9();
    mo9 = new Set([...N].filter((x) => x[1] >= 14).map((x) => x[0]));
    return;
    cn9 = ch;
    if (!matN)
      matN = new T.ShaderMaterial({
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        uniforms: { tt: { value: 0 }, h: { value: 1 }, al: { value: 1 }, sf: { value: -1 }, su: { value: -1 }, an: { value: 1 } },
        vertexShader: `attribute vec3 og,md,dl,k;attribute vec4 q;uniform float tt,h,al,sf,su,an;varying vec4 c;void main(){float s=fract(tt/12.+q.x)/.3,v=0.;vec3 p=position+dl;float a=q.y;if(s<1.&&an>.5){float e=s*s*(3.-2.*s);p=mix(mix(og,md,e),mix(md,position+dl,e),e);v=sin(3.1416*s);a=max(a,min(1.,v*3.));}if(sf>=0.&&abs(q.w-sf)>.5)a*=.08;if(su>=0.&&abs(q.z-su)>.5)a*=.08;vec4 w=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*w;gl_PointSize=max(2.,.05*(1.+v*.45)*h/-w.z);c=vec4(mix(k,vec3(1.),v*.4),a*al);}`,
        fragmentShader: `varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.28,d)*c.a;if(a<.01)discard;gl_FragColor=vec4(c.rgb*a,a);}`,
      });
    const n = ps.length,
      ge = new T.BufferGeometry(),
      jn = new Map(),
      frac = (x) => x - Math.floor(x),
      A3 = (q, f, z) => {
        const L0 = ps,
          m9 = new Float32Array(L0.length * z);
        for (let i = 0; i < L0.length; i++) {
          const v = f(L0[i], i);
          for (let j = 0; j < z; j++) m9[i * z + j] = v[j];
        }
        ge.setAttribute(q, new T.BufferAttribute(m9, z));
      };
    A3("position", (k) => F[k.f].p, 3);
    A3("og", (k) => U[k.u].p, 3);
    A3(
      "md",
      (k) => {
        const P = F[k.f].p,
          Q = U[k.u].p,
          d = Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]);
        return [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2 + d * 0.14, (P[2] + Q[2]) / 2];
      },
      3,
    );
    A3(
      "dl",
      (k) => {
        const m = N.get(k.f);
        if (m < 14) return [0, 0, 0];
        const j = jn.get(k.f) || 0;
        jn.set(k.f, j + 1);
        const y = 1 - (2 * ((j % m) + 0.5)) / m,
          a = j * 2.399963,
          q = Math.sqrt(1 - y * y),
          R = RM * Math.sqrt(m * UN);
        return [Math.cos(a) * q * R, y * R, Math.sin(a) * q * R];
      },
      3,
    );
    A3("k", (k) => PAL.tipo[k.c], 3);
    A3(
      "q",
      (k, i) => [
        frac(k.u * 0.618034 + k.f * 0.381966 + frac(Math.sin(i * 78.233) * 43758.5453) * 0.42),
        N.get(k.f) >= 14 ? 0.95 : 0,
        k.u,
        k.f,
      ],
      4,
    );
    [matL, matP].forEach((m) => (m.depthTest = true));
    BO.forEach((b) => S.remove(b));
    if (!BO.g) ((BO.g = new T.SphereGeometry(1, 28, 18)), (BO.m = new T.MeshBasicMaterial({ color: 0x050a1c })));
    BO = Object.assign(
      [...mo9].map((f) => {
        const b = new T.Mesh(BO.g, BO.m);
        b.position.set(...F[f].p);
        b.r9 = RM * Math.sqrt(N.get(f) * UN) * 0.965;
        b.renderOrder = -1;
        b.f9 = f;
        S.add(b);
        return b;
      }),
      { g: BO.g, m: BO.m },
    );
    if (CN) {
      S.remove(CN);
      CN.geometry.dispose();
    }
    CN = new T.Points(ge, matN);
    CN.frustumCulled = false;
    S.add(CN);
  };
  let LU8 =
    new Map(); /* dependência: cada órgão é uma esfera de pontos; o miolo é a parte do maior fornecedor, e a posição é quanto ela pesa */
  const esferas = (A, px) => {
    const mb = A.w < 500,
      fz = mb ? 12 : grande9() ? 16 : 14,
      f1 = (v) => v.toFixed(1),
      lar = (t, z = fz) => t.length * z * 0.54,
      dp = (u) => dU[u].p > 0.5,
      seu = (k) => dU[k.u].f == k.f,
      ok8 = (u) => pq9 == 2 && dU[u].alt >= 0.1,
      pt8 = (u) => (pq9 == 2 ? dU[u].alt : dU[u].p);
    unid9(A);
    const { ps } = pontos9();
    const val = U.map(() => 0);
    K.forEach((k) => {
      if (k.fim >= HOJE && k.fim >= limite()) val[k.u] += k.v;
    });
    const O = val.map((v, u) => ({ u, v, p: dU[u].p })).filter((o) => o.v && o.p),
      mx = Math.max(...O.map((o) => o.v));
    let RX = mb ? Math.min(A.w * 0.16, A.h * 0.12) : Math.min(A.w * 0.1, A.h * 0.2),
      esp = 2,
      X,
      x0,
      x1,
      oc,
      pos;
    const yt = A.y + (mb ? 24 : 28),
      yb = A.y + A.h - (mb ? 46 : 44),
      ym = (yt + yb) / 2;
    /* o maior tamanho em que nenhuma esfera cobre outra */
    const cD9 = [A.x, A.y, A.w, A.h, UN, HOJE, limite(), K.length, pq9].join(),
      es0 = CD9.get(cD9);
    for (const es of es0 ? [es0] : [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6]) {
      let ruim = 0;
      const sR = (RX * es) / Math.sqrt(mx);
      esp = sR * Math.sqrt(Math.PI * 1e6 * UN);
      O.forEach((o) => {
        o.r = Math.max(mb ? 5 : 7, sR * Math.sqrt(o.v));
        o.y = null;
        o.q = null;
      });
      /* eixo: a faixa acima de 50%, que é a pergunta, ganha mais espaço */
      const pf = (p) => (p <= 0.5 ? p * 0.8 : 0.4 + (p - 0.5) * 1.2),
        sp = A.w - (mb ? 8 : 30);
      x0 = A.x + (mb ? 4 : 16);
      x1 = x0 + sp - Math.max(8, ...O.map((o) => o.r + 6 - (1 - pf(o.p)) * sp));
      X = (p) => x0 + pf(p) * (x1 - x0);
      oc = [];
      pos = [];
      const livre = (x, y, R, q) =>
        y - R >= yt &&
        y + R <= yb &&
        x - R >= A.x - 6 &&
        x + R <= A.x + A.w + 6 &&
        pos.every((o) => Math.hypot(o.x - x, o.y - y) >= o.r + R + (mb ? 5 : 9)) &&
        oc.every((c) => {
          const a = Math.max(c[0], Math.min(x, c[2])),
            e = Math.max(c[1], Math.min(y, c[3]));
          return Math.hypot(a - x, e - y) > R + 5;
        }) &&
        (!q ||
          (q[0] >= A.x - 6 &&
            q[2] <= A.x + A.w + 8 &&
            q[1] >= yt - 6 &&
            q[3] <= yb + 2 &&
            oc.every((c) => q[0] > c[2] + 5 || q[2] + 5 < c[0] || q[1] > c[3] + 1 || q[3] + 1 < c[1]) &&
            pos.every((o) => {
              const a = Math.max(q[0], Math.min(o.x, q[2])),
                e = Math.max(q[1], Math.min(o.y, q[3]));
              return Math.hypot(a - o.x, e - o.y) > o.r + 5;
            })));
      [...O]
        .sort((a, b) => b.r - a.r)
        .forEach((o, i) => {
          const al = dp(o.u),
            nm = U[o.u].n.replace("Desenvolvimento", "Desenv."),
            pc = al ? pct(pt8(o.u)).replace("menos de ", "<") : "",
            z = al ? fz : fz * 0.88,
            x = X(o.p),
            de = lar(nm) * 0.56 < o.r - 3,
            w = lar(nm + (al ? "  −" + pc : ""), z) * (al ? 1.04 : 1),
            h = z * 0.62;
          Object.assign(o, { x, nm, pc, al, z, de });
          const cx9 = (y) =>
            de
              ? [null]
              : [
                  [x - w / 2, y + o.r + 7, x + w / 2, y + o.r + 7 + 2 * h],
                  [x + o.r + 8, y - h, x + o.r + 8 + w, y + h],
                  [x - o.r - 8 - w, y - h, x - o.r - 8, y + h],
                  [x - w / 2, y - o.r - 7 - 2 * h, x + w / 2, y - o.r - 7],
                ];
          const sg = i % 2 ? -1 : 1;
          busca: for (const com of de ? [1] : [1, 0])
            for (let d = 0; d <= (yb - yt) / 2; d += 3)
              for (const y of d ? [ym + sg * d, ym - sg * d] : [ym])
                for (const q of com ? cx9(y) : [null])
                  if (livre(x, y, o.r, q)) {
                    o.y = y;
                    o.q = q;
                    break busca;
                  }
          if (o.y == null) {
            ruim++;
            let m = 1e9;
            for (let y = yt + o.r; y <= yb - o.r; y += 4) {
              const c = pos.reduce((a, e) => a + Math.max(0, e.r + o.r + 4 - Math.hypot(e.x - x, e.y - y)), 0);
              if (c < m) {
                m = c;
                o.y = y;
              }
            }
          }
          pos.push(o);
          if (o.q) oc.push(o.q);
        });
      if (!ruim || es == 0.6) {
        CD9.set(cD9, es);
        break;
      }
    }
    const de9 = new Map(O.map((o) => [o.u, o])),
      gr = new Map(O.map((o) => [o.u, [[], []]]));
    ps.forEach((k) => gr.get(k.u)?.[seu(k) ? 0 : 1].push(k));
    const pt = new Map();
    gr.forEach((g, u) => {
      const o = de9.get(u),
        l = [...g[0], ...g[1]];
      l.forEach((k, j) => {
        const q = (o.r - 1.5) * Math.sqrt((j + 0.5) / l.length),
          a = j * 2.399963;
        pt.set(k, [o.x + q * Math.cos(a), o.y + q * Math.sin(a), a, q]);
      });
    });
    const n = ps.length,
      ge = new T.BufferGeometry(),
      A3 = (q, f, z) => {
        const L0 = ps,
          m9 = new Float32Array(L0.length * z);
        for (let i = 0; i < L0.length; i++) {
          const v = f(L0[i], i);
          for (let j = 0; j < z; j++) m9[i * z + j] = v[j];
        }
        ge.setAttribute(q, new T.BufferAttribute(m9, z));
      },
      frac = (x) => x - Math.floor(x),
      z0 = (k) => pt.get(k) || [A.x, A.y, 0, 0];
    A3("position", (k) => F[k.f].p, 3);
    A3("b", (k) => mundo(z0(k)[0], z0(k)[1]), 3);
    A3("k", (k) => (dp(k.u) && seu(k) ? (ok8(k.u) ? [0.18, 0.75, 0.55] : PAL.at) : seu(k) ? [0.42, 0.62, 0.96] : [0.36, 0.52, 0.82]), 3);
    A3("z", () => [0.05], 1);
    A3("zb", () => [Math.min(3.4, Math.max(2.1, esp * 1.02)) * px], 1);
    A3("o", () => [0], 1);
    A3("ob", (k) => [seu(k) ? (dp(k.u) ? 1 : 0.8) : 0.42], 1);
    A3("t", () => [0], 1);
    A3("i", (k) => [k.f], 1);
    A3("y", () => [3], 1);
    A3(
      "cq",
      (k, i) => {
        const o = de9.get(k.u),
          p = z0(k),
          h = frac(Math.sin(i * 41.7) * 9631.7),
          a = p[2] + 0.75 + h * 0.7,
          q = o.r * (0.3 + 0.6 * h),
          c = mundo(o.x + q * Math.cos(a), o.y + q * Math.sin(a));
        return [c[0], c[1], 1, dp(k.u) ? dU[k.u].f : -5];
      },
      4,
    );
    /* os pontos giram dentro da própria esfera */
    A3(
      "og",
      (k, i) => {
        const o = de9.get(k.u),
          p = z0(k),
          h = frac(Math.sin(i * 78.233) * 43758.5453),
          a = p[2] + 1.5 + h * 1.4,
          q = Math.min(p[3] + o.r * 0.12, o.r - 1.5),
          c = mundo(o.x + q * Math.cos(a), o.y + q * Math.sin(a));
        return [c[0], c[1], k.u, h];
      },
      4,
    );
    if (CP) {
      S.remove(CP);
      CP.geometry.dispose();
    }
    CP = new T.Points(ge, matC);
    CP.frustumCulled = false;
    S.add(CP);
    liga9(ps);
    /* camada de leitura */
    const xm = X(0.5),
      cab = mb ? "mais da metade com um só" : "mais da metade com um só fornecedor";
    LU8 = new Map();
    $("qd").innerHTML =
      `<svg class="fu" width="${W}" height="${H}"><defs><linearGradient id="gx8"><stop offset="0" stop-color="#ff9e54" stop-opacity=".045"/><stop offset="1" stop-color="#ff9e54" stop-opacity="0"/></linearGradient></defs><rect x="${f1(xm)}" y="${f1(yt - 4)}" width="${f1(x1 - xm)}" height="${f1(yb - yt + 8)}" fill="url(#gx8)"/><path class="x8" d="M${f1(X(0))} ${f1(yb + 7)}H${f1(x1)}${[0, 0.25, 0.5, 0.75, 1].map((p) => `M${f1(X(p))} ${f1(yb + 3)}v8`).join("")}"/><path class="m8" d="M${f1(xm)} ${f1(yt - 22)}V${f1(yb + 7)}"/>${O.map(
        (o) => {
          const q = pt8(o.u) * 100;
          return `<g class="b8${o.al ? " al" : ""}${ok8(o.u) ? " ok8" : ""}" data-u="${o.u}" role="button" tabindex="0" aria-label="${esc(U[o.u].n)}: ${pct(o.p)} com ${esc(F[dU[o.u].f].n)}"><circle class="h8" cx="${f1(o.x)}" cy="${f1(o.y)}" r="${f1(Math.max(o.r + 4, 13))}"/><circle class="f0" cx="${f1(o.x)}" cy="${f1(o.y)}" r="${f1(o.r + 3)}"/>${pq9 == 2 && !o.al ? "" : `<circle class="f1" pathLength="100" data-q="${f1(q)}" stroke-dasharray="${f1(q)} 200" cx="${f1(o.x)}" cy="${f1(o.y)}" r="${f1(o.r + 3)}" transform="rotate(-90 ${f1(o.x)} ${f1(o.y)})"/>`}</g>`;
        },
      ).join("")}</svg><svg id="ql" width="1" height="1"></svg><div id="q9"></div>` +
      [0, 0.25, 0.5, 0.75, 1]
        .map((p) => `<em class="e9${p == 1 ? " fi" : p ? "" : " in"}" style="left:${f1(X(p))}px;top:${f1(yb + 13)}px">${br(p * 100)}%</em>`)
        .join("") +
      `<em class="e9 c9" style="left:${f1((X(0.75) + xm) / 2)}px;top:${f1(yb + 13)}px">${X(0.75) - xm < 250 ? "" : "parte com o maior fornecedor"}</em><em class="e9 k9" style="left:${f1(xm + 10)}px;top:${f1(yt - 24)}px">${cab}</em>` +
      O.filter((o) => o.de || o.q)
        .map((o) => {
          const v = o.al ? `<b class="p8">${o.pc}</b><b class="n8">−${o.pc}</b>` : "",
            c = `fo bl8${o.al ? " al" : ""}${ok8(o.u) ? " ok8" : ""}`;
          if (!o.de)
            return `<em class="${c}" data-u="${o.u}" style="left:${f1(o.q[0])}px;top:${f1((o.q[1] + o.q[3]) / 2)}px;font-size:${f1(o.z)}px">${esc(o.nm)}${v ? " " + v : ""}</em>`;
          const g = Math.min(mb ? 15 : 21, Math.max(fz * 0.92, o.r * 0.27), (o.r * 1.72) / (o.nm.length * 0.54));
          return `<em class="${c} d8" data-u="${o.u}" style="left:${f1(o.x)}px;top:${f1(o.y)}px;font-size:${f1(g)}px"><p>${esc(o.nm)}</p>${v}${o.al && o.r > (mb ? 44 : 54) ? `<small>${esc(curto9(F[dU[o.u].f].n))}</small>` : ""}</em>`;
        })
        .join("");
    const qd8 = new Map();
    O.forEach((o) => {
      if (o.al) {
        const f = dU[o.u].f;
        (qd8.get(f) || qd8.set(f, []).get(f)).push(o);
      }
    });
    QK = "";
    QT = 0;
    matC.uniforms.qa.value = matC.uniforms.qe.value = 0;
    QF = [...qd8]
      .map(([f, l]) => ({
        f,
        x: 0,
        y: 0,
        r: 1,
        l: l.map((o) => ({ ...dU[o.u], i: o.u, v: vU[o.u], x: o.x, y: o.y, r: o.r })),
        v: l.reduce((a, o) => a + dU[o.u].p * vU[o.u], 0),
      }))
      .sort((a, b) => b.v - a.v);
    const u8 = $("u8");
    if (u8) u8.textContent = `1 ponto: ${UN > 1 ? `R$ ${UN} milhões` : "R$ 1 milhão"}`;
  };
  const fluxo = (A, px) => {
      const mb = A.w < 500,
        L = K.filter((k) => k.fim >= HOJE && k.fim >= limite()),
        cx = A.x + A.w / 2,
        cy = A.y + A.h / 2,
        fz = mb ? 12 : grande9() ? 16 : 14,
        ry = mb ? Math.min(A.h / 2 - 26, (A.w / 2) * 1.2) : A.h / 2 - 32,
        rx = mb ? A.w / 2 - 14 : Math.min(A.w / 2 - 118, ry * 1.62),
        tt9 = L.reduce((a, k) => a + k.v, 0),
        f1 = (v) => v.toFixed(1);
      if (!tt9) return;
      /* unidade: o menor valor redondo que ainda deixa os pontos separados */
      const largo = rx / ry > 1.25,
        area9 = (largo ? 0.46 : 0.4) * rx * ry * Math.PI;
      unid9(A);
      const { ps, N } = pontos9();
      const esp = Math.sqrt(area9 / ps.length) * 0.98,
        raioF = (n) => Math.sqrt(n / Math.PI) * esp * 1.0 + 1,
        E = [],
        mn = mb ? 14 : 18;
      /* os maiores viram montes, encaixados do centro para fora */
      const cabe = (x, y, q) =>
        Math.hypot(x / (rx * 0.8 - q), y / (ry * 0.8 - q)) <= 1 && E.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + q + (mb ? 3 : 6));
      const G9 = [...N].filter(([, n]) => n >= mn);
      const cE9 = [rx, ry, UN, HOJE, limite(), K.length].map((x) => (typeof x == "number" ? x.toFixed(2) : x)).join();
      if (CE9.has(cE9)) CE9.get(cE9).forEach((o) => E.push({ ...o }));
      else
        G9.forEach(([f, n], i) => {
          const q = raioF(n);
          let a0 = i * 2.4,
            ac = null;
          if (i < 3 && largo && G9.length > 2) {
            const z = G9.slice(0, 3).map((x) => raioF(x[1])),
              w = z[0] + z[1] + z[2] + 8;
            ac = [
              [z[0] - w, 0],
              [w - z[1], 0],
              [2 * z[0] - w + 8 + z[2], 0],
            ][i];
          } else if (i < 3) {
            const z = [...G9.slice(0, 3)].map((x) => raioF(x[1])),
              T3 = [
                [-1, -0.1],
                [1, -0.12],
                [0.12, 1],
              ][i],
              w = (z[0] + z[1]) / 2 + 6;
            ac = i < 2 ? [i ? z[0] + 4 + (z[1] - z[0]) / 2 : -z[1] - 4 + (z[1] - z[0]) / 2, -z[2] * 0.42] : [0, 0];
            if (i == 2) {
              for (let y = 0; y < ry; y += 2)
                if (cabe(ac[0], y, q)) {
                  ac = [((z[1] - z[0]) / 2) * -1, y];
                  if (!cabe(ac[0], y, q)) {
                    ac = [0, y];
                  }
                  break;
                }
            }
          } else
            for (let d = 0; d < rx && !ac; d += 4)
              for (let j = 0; j < 40; j++) {
                const a = a0 + (j * Math.PI) / 20,
                  x = Math.cos(a) * d,
                  y = (Math.sin(a) * d * ry) / rx;
                if (cabe(x, y, q)) {
                  ac = [x, y];
                  break;
                }
              }
          if (ac) E.push({ f, n, x: ac[0], y: ac[1], r: q });
        });
      if (CE9.size > 12) CE9.clear();
      CE9.set(
        cE9,
        E.map((o) => ({ ...o })),
      );
      const mont = new Map(E.map((o) => [o.f, o])),
        pos = new Map(),
        jn = new Map();
      let nb = 0;
      const cinto = [];
      ps.forEach((k) => {
        const o = mont.get(k.f);
        if (!o) {
          cinto.push(k);
          return;
        }
        const j = jn.get(k.f) || 0;
        jn.set(k.f, j + 1);
        const q = (o.r - 1.5) * Math.sqrt((j + 0.5) / o.n),
          a = j * 2.399963;
        pos.set(k, [o.x + q * Math.cos(a), o.y + q * Math.sin(a)]);
      });
      /* os demais formam um cinturão entre os montes e os órgãos */
      cinto.forEach((k, i) => {
        let h = Math.sin(i * 12.9898) * 43758.5453;
        h -= Math.floor(h);
        const a = i * 2.399963,
          z = 0.835 + 0.085 * h;
        pos.set(k, [Math.cos(a) * rx * z, Math.sin(a) * ry * z]);
      });
      /* órgãos no anel, na direção de quem mais recebe deles; o arco é a parte do valor */
      const val = U.map(() => 0),
        dx = U.map(() => [0, 0]);
      ps.forEach((k) => {
        const p = pos.get(k);
        dx[k.u][0] += p[0] / rx;
        dx[k.u][1] += p[1] / ry;
      });
      L.forEach((k) => (val[k.u] += k.v));
      const O = val
          .map((v, u) => ({ u, v, a: Math.atan2(dx[u][1], dx[u][0]) }))
          .filter((o) => o.v)
          .sort((a, b) => a.a - b.a),
        vao = 0.022,
        tot9 = O.reduce((a, o) => a + Math.max(o.v / tt9, 0.006), 0);
      let an = O[0].a - 0.3;
      const EL = (a, z = 1) => [Math.cos(a) * rx * z, Math.sin(a) * ry * z];
      O.forEach((o) => {
        const w = (Math.max(o.v / tt9, 0.006) / tot9) * (2 * Math.PI - vao * O.length);
        o.i = an;
        o.w = w;
        o.m = an + w / 2;
        an += w + vao;
      });
      const deU = new Map(O.map((o) => [o.u, o]));
      const n = ps.length,
        ge = new T.BufferGeometry(),
        A3 = (q, f, z) => {
          const L0 = ps,
            m9 = new Float32Array(L0.length * z);
          for (let i = 0; i < L0.length; i++) {
            const v = f(L0[i], i);
            for (let j = 0; j < z; j++) m9[i * z + j] = v[j];
          }
          ge.setAttribute(q, new T.BufferAttribute(m9, z));
        },
        frac = (x) => x - Math.floor(x),
        W9 = (p) => mundo(cx + p[0], cy + p[1]);
      A3("position", (k) => F[k.f].p, 3);
      A3("b", (k) => W9(pos.get(k)), 3);
      A3("k", (k) => PAL.tipo[k.c], 3);
      A3("z", () => [0.05], 1);
      A3("zb", (k) => [(mont.has(k.f) ? Math.min(3.4, esp * 1.02) : 2.4) * px], 1);
      A3("o", () => [0], 1);
      A3("ob", (k) => [mont.has(k.f) ? 1 : 0.85], 1);
      A3("t", () => [0], 1);
      A3("i", () => [-9], 1);
      A3("y", () => [3], 1);
      A3("cq", (k) => [0, 0, 1, k.f], 4);
      A3(
        "og",
        (k, i) => {
          const o = deU.get(k.u),
            h = frac(Math.sin(i * 78.233) * 43758.5453),
            c = W9(EL(o.i + o.w * h));
          return [c[0], c[1], k.u, frac(k.u * 0.618034 + k.f * 0.381966 + h * 0.42)];
        },
        4,
      );
      if (CP) {
        S.remove(CP);
        CP.geometry.dispose();
      }
      CP = new T.Points(ge, matC);
      CP.frustumCulled = false;
      S.add(CP);
      liga9(ps);
      {
        const pf = new Map();
        ps.forEach((k) => pf.has(k.f) || pf.set(k.f, pos.get(k)));
        FG = {
          x: cx,
          y: cy,
          f: (f) => {
            const o = mont.get(f) ? [mont.get(f).x, mont.get(f).y] : pf.get(f);
            return o && [cx + o[0], cy + o[1]];
          },
          o: (u) => {
            const o = deU.get(u);
            if (!o) return;
            const p = EL(o.m);
            return [cx + p[0], cy + p[1]];
          },
        };
      }
      /* camada de leitura */
      const cam9 = (a, w, z) => {
          const m = Math.max(2, Math.ceil(w / 0.05)),
            l = [];
          for (let i = 0; i <= m; i++) {
            const p = EL(a + (w * i) / m, z);
            l.push(f1(cx + p[0]) + " " + f1(cy + p[1]));
          }
          return "M" + l.join("L");
        },
        lar = (t) => t.length * fz * 0.54,
        oc = [],
        rt = [];
      [...O]
        .sort((a, b) => b.v - a.v)
        .forEach((o) => {
          for (const dn of o.v / tt9 > 0.025 ? [0, 1] : [0]) {
            const p = EL(o.m, dn ? 0.9 : 1),
              nx = Math.cos(o.m) / rx,
              ny = Math.sin(o.m) / ry,
              h = Math.hypot(nx, ny),
              x = cx + p[0] + (dn ? 0 : (nx / h) * 13),
              y = cy + p[1] + (dn ? 0 : (ny / h) * 15),
              nm = U[o.u].n.replace("Desenvolvimento", "Desenv."),
              w = lar(nm),
              e = dn ? -Math.cos(o.m) : Math.cos(o.m),
              l = e > 0.3 ? x : e < -0.3 ? x - w : x - w / 2,
              b = [l, y - fz * 0.65, l + w, y + fz * 0.65];
            if (
              b[0] < A.x - 6 ||
              b[2] > A.x + A.w + 6 ||
              b[1] < A.y - 14 ||
              b[3] > A.y + A.h + 12 ||
              oc.some((c) => b[0] < c[2] + 6 && b[2] + 6 > c[0] && b[1] < c[3] && b[3] > c[1])
            )
              continue;
            oc.push(b);
            rt.push(`<em class="fo" data-fu="${o.u}" style="left:${f1(l)}px;top:${f1(y)}px;font-size:${fz}px">${esc(nm)}</em>`);
            break;
          }
        });
      $("qd").innerHTML =
        `<svg class="fu" width="${W}" height="${H}">${O.map((o) => `<path class="fa" data-fu="${o.u}" d="${cam9(o.i, o.w, 1)}"/>`).join("")}${E.map((o) => `<circle class="fm" data-ff="${o.f}" cx="${f1(cx + o.x)}" cy="${f1(cy + o.y)}" r="${f1(o.r + 2)}"/>`).join("")}<g class="fg"></g></svg>` +
        rt.join("") +
        E.map((o, i) => {
          const nm = curto9(F[o.f].n),
            g = i < 3 ? Math.min(mb ? 15 : 22, o.r * 0.34) : fz * 0.9;
          return i < 3 || (i < 11 && o.r > nm.length * g * 0.27 && !mb)
            ? `<div class="fr${i < 3 ? " gr" : ""}" data-fr="${o.f}" style="left:${f1(cx + o.x)}px;top:${f1(cy + o.y)}px;font-size:${f1(g)}px"><b>${esc(nm)}</b><p>${px1(vF[o.f] / tot)}</p></div>`
            : "";
        }).join("");
      marca9();
      if (UN != UNt) {
        UNt = UN;
        texto();
      }
    },
    /* escolha de um fornecedor ou órgão */
    marca9 = () => {
      ds9 = rk == "a" ? discreto() : -1;
      if (!fl9()) return;
      const sl = sel || (rk == "a" ? { t: 0, q: ds9 } : null);
      $("qd").classList.toggle("sl9", !!sl);
      const lig = new Set();
      if (sl)
        K.forEach((k) => {
          if (k.fim >= HOJE && k.fim >= limite() && (sl.t ? k.u == sl.q : k.f == sl.q)) lig.add(sl.t ? k.f : k.u);
        });
      marca8(sl, lig);
      $("qd")
        .querySelectorAll(".fi")
        .forEach((e) => e.classList.toggle("ac", !!sl && e.dataset.l == (sl.t ? "u" : "f") + sl.q));
      $("qd")
        .querySelectorAll("[data-fu]")
        .forEach((e) => e.classList.toggle("ap", !!sl && (sl.t ? +e.dataset.fu != sl.q : !lig.has(+e.dataset.fu))));
      $("qd")
        .querySelectorAll("[data-fr]")
        .forEach((e) => e.classList.toggle("ap", !!sl && (sl.t ? !lig.has(+e.dataset.fr) : +e.dataset.fr != sl.q)));
      $("qd")
        .querySelectorAll("[data-ff]")
        .forEach((e) => e.classList.toggle("es", !!sl && !sl.t && +e.dataset.ff == sl.q));
    };
  const CE9 = new Map(),
    CD9 = new Map();
  const EN9 = { g: document.createElement("canvas").getContext("2d"), m: {} };
  const pais = (A, px) => {
    const mb = A.w < 500,
      st = 1,
      s = Math.min((A.h - 10) / (1955 * 0.79), (A.w - (mb ? 44 : 110)) / 1905),
      x0 = A.x + (A.w - 1905 * s) / 2,
      y0 = A.y + A.h * (mb ? 0.56 : 0.51) - (1955 * s) / 2,
      X = (x) => x0 + x * s,
      Y = (y) => y0 + y * s * st,
      m = porUF(),
      L = K.filter((k) => k.fim >= HOJE).sort((a, b) => b.v - a.v);
    const tr = `matrix(${s},0,0,${s * st},${x0},${y0})`,
      cam9 = (c) =>
        Object.entries(MP.e)
          .map(([u, [, d]]) => `<path ${c}="${u}" d="${d}"/>`)
          .join("");
    if ($("mb").dataset.k !== tr + W + H) {
      $("mb").dataset.k = tr + W + H;
      $("mb").innerHTML =
        [-18, -15, -12, -9, -6, -3]
          .map(
            (h, i) =>
              `<svg class="bs9" data-h="${h}" width="${W}" height="${H}"><g class="su" transform="${tr}">${cam9("data-u9")}</g></svg>`,
          )
          .join("") + `<svg width="${W}" height="${H}"><g class="su" transform="${tr}">${cam9("data-u9")}</g></svg>`;
    }

    /* n contratos, n pontos. Em Contratos, cada um fica na cidade de quem compra; em Valor, a mesma quantidade é repartida pela parte de cada cidade */
    const n = L.length,
      cn = L.map(cid9),
      vc9 = new Map(),
      nc = new Map();
    L.forEach((k, i) => {
      vc9.set(cn[i], (vc9.get(cn[i]) || 0) + k.v);
      nc.set(cn[i], (nc.get(cn[i]) || 0) + 1);
    });
    const t9 = L.reduce((a, k) => a + k.v, 0),
      co = [...vc9].map(([c, v]) => ({ c, q: (v / t9) * n })),
      fz = new Map(co.map((o) => [o.c, Math.floor(o.q)]));
    {
      let f = n - [...fz.values()].reduce((a, b) => a + b, 0);
      co.sort((a, b) => (b.q % 1) - (a.q % 1)).forEach((o) => {
        if (f-- > 0) fz.set(o.c, fz.get(o.c) + 1);
      });
    }
    /* sequência de baixa discrepância dentro do contorno: qualquer começo dela já cobre o estado por igual */
    const ench9 = (() => {
      const g = EN9.g,
        m = EN9.m;
      return (u, n) => {
        const o =
          m[u] ||
          (m[u] = (() => {
            const e = document.createElementNS("http://www.w3.org/2000/svg", "path");
            e.setAttribute("d", MP.e[u][1]);
            $("mb").firstElementChild.append(e);
            const b = e.getBBox();
            e.remove();
            return { p: new Path2D(MP.e[u][1]), b, l: [], i: 0, ok: 0 };
          })());
        while (o.l.length < n && o.i < 4e5) {
          const x = o.b.x + o.b.width * ((o.i * 0.7548776662 + 0.5) % 1),
            y = o.b.y + o.b.height * ((o.i * 0.569840291 + 0.5) % 1);
          o.i++;
          if (g.isPointInPath(o.p, x, y)) o.l.push([x, y]);
        }
        o.a = (o.b.width * o.b.height * o.l.length) / Math.max(1, o.i);
        return o;
      };
    })();
    const nv = new Map(fz),
      cv = cn.map((c) => {
        const f = fz.get(c);
        if (f > 0) {
          fz.set(c, f - 1);
          return c;
        }
        return -1;
      }),
      so = [...fz].flatMap(([c, f]) => Array(Math.max(0, f)).fill(c));
    {
      let z = 0;
      cv.forEach((c, i) => {
        if (c < 0) cv[i] = so[z++];
      });
    }
    const jn = new Map(),
      jv = new Map(),
      ix = (m, c) => {
        const j = m.get(c) || 0;
        m.set(c, j + 1);
        return j;
      },
      ent = !M9 || mix < 0.05,
      ant = M9,
      un9 = new Map(),
      uv9 = new Map(),
      lugar = (u, j) => {
        const o = ench9(u, j + 1),
          q = o.l[j] || o.l[j % o.l.length];
        return u == "DF" ? [q[0] - o.b.x - o.b.width / 2, q[1] - o.b.y - o.b.height / 2] : [X(q[0]), Y(q[1])];
      };
    M9 = {
      n,
      s,
      sp: 3.4 * s,
      x0,
      y0,
      cx: x0 + (1905 * s) / 2,
      cy: y0 + (1955 * s) / 2,
      A,
      px,
      mb,
      nc,
      nv,
      vc9,
      un: t9 / n,
      p: Array.from({ length: n }, (_, i) => {
        const a = cn[i],
          b = cv[i],
          ja = ix(jn, a),
          jb = ix(jv, b),
          h = (i * 0.61803399) % 1;
        return {
          a: [X(MP.c[a][0]), Y(MP.c[a][1])],
          b: [X(MP.c[b][0]), Y(MP.c[b][1])],
          ja,
          jb,
          na: nc.get(a),
          nb: nv.get(b),
          fa: lugar(MP.c[a][2], ix(un9, MP.c[a][2])),
          fb: lugar(MP.c[b][2], ix(uv9, MP.c[b][2])),
          t: ((i * 0.7548777) % 1) * 6.2832,
          q: Math.sqrt((i * 0.5698403) % 1),
          h,
          ua: MP.c[a][2],
          ub: MP.c[b][2],
          sg: a == b ? 0 : h > 0.5 ? 1 : -1,
        };
      }),
      hm: ((mb ? 0.36 : 0.5) * A.h) / n / 0.86,
      df: [X(MP.c[CAPI.DF][0]), Y(MP.c[CAPI.DF][1])],
      da: ench9("DF", 1).a,
      db: ench9("DF", 1).b,
      pm: ent ? +(met == "v") : ant.pm,
      k: ent ? 1 : ant.k,
      x: ent ? 0 : ant.x,
      y: ent ? 0 : ant.y,
      f: ent ? 0 : ant.f,
      uf: ent ? null : ant.uf,
      suja: true,
    };
    if (ent) {
      M9.x = M9.cx;
      M9.y = M9.cy;
    }
    /* terreno: pontos por igual dentro de cada estado, só como chão do relevo */
    const es9 = Object.keys(MP.e).map((u) => [u, ench9(u, 80).a]),
      at9 = es9.reduce((a, [, v]) => a + v, 0),
      NG = mb ? 2600 : 5200,
      gr9 = es9.flatMap(([u, a]) => {
        const n = Math.max(3, Math.round((NG * a) / at9));
        return ench9(u, n)
          .l.slice(0, n)
          .map(([x, y]) => ({ u, x: X(x), y: Y(y) }));
      });
    M9.ce = Object.fromEntries(
      Object.keys(MP.e).map((u) => {
        const l = ench9(u, 60).l.slice(0, 60),
          q = l.length || 1;
        return [u, [X(l.reduce((a, p) => a + p[0], 0) / q), Y(l.reduce((a, p) => a + p[1], 0) / q)]];
      }),
    );
    M9.cs = [...nc.keys()].map((c) => ({ c, x: X(MP.c[c][0]), y: Y(MP.c[c][1]), n: nc.get(c) / n, v: (nv.get(c) || 0) / n }));
    M9.ic = new Map(M9.cs.map((o, i) => [o.c, i]));
    M9.p.forEach((o, i) => {
      o.ia = M9.ic.get(cn[i]);
      o.ib = M9.ic.get(cv[i]);
    });
    M9.hx = ((mb ? 120 : 205) * A.h) / 545 / 0.86;
    const sg9 = (q) => ((6.5 + 27 * Math.sqrt(q)) * s) / 0.36;
    M9.sg = sg9;
    const al9 = (q) =>
        M9.cs
          .filter((c) => c[q] >= 0.002)
          .map((c) => {
            const z = sg9(c[q]);
            return [c.x, c.y, z * z * 12, c[q] * M9.hx, 2 * z * z];
          }),
      an9_ = al9("n"),
      av9_ = al9("v"),
      som9 = (l, o) => {
        let h = 0;
        for (let i = 0; i < l.length; i++) {
          const c = l[i],
            a = c[0] - o.x,
            b = c[1] - o.y,
            d = a * a + b * b;
          if (d < c[2]) h += c[3] * Math.exp(-d / c[4]);
        }
        return h;
      };
    gr9.forEach((o) => {
      o.hn = som9(an9_, o);
      o.hv = som9(av9_, o);
      o.d = Math.hypot(o.x - M9.df[0], o.y - M9.df[1]);
    });
    M9.gr = gr9;
    const L3 = [...L, ...gr9.map(() => ({ f: 0, u: 0, c: 0, v: 0, fim: 0 }))],
      ge = new T.BufferGeometry(),
      A3 = (q, f, z) => {
        const L0 = L3,
          m9 = new Float32Array(L0.length * z);
        for (let i = 0; i < L0.length; i++) {
          const v = f(L0[i], i);
          for (let j = 0; j < z; j++) m9[i * z + j] = v[j];
        }
        ge.setAttribute(q, new T.BufferAttribute(m9, z));
      };
    A3("position", (k) => F[k.f].p, 3);
    A3("b", () => [0, 0, 0], 3);
    A3("k", () => PAL.fundo[0], 3);
    A3("z", () => [0.05], 1);
    A3("zb", () => [0.05], 1);
    A3("o", () => [0], 1);
    A3("ob", () => [0.7], 1);
    A3("t", () => [0], 1);
    A3("i", () => [-9], 1);
    A3("y", () => [3], 1);
    ge.setIndex(L3.map((_, j) => L3.length - 1 - j));
    if (CP) {
      S.remove(CP);
      CP.geometry.dispose();
    }
    CP = new T.Points(ge, matC);
    CP.frustumCulled = false;
    S.add(CP);
    poe9();
    liga9(L3);
    EX = { mb, y: A.y, h: A.h };
    TR = Object.values(m)
      .filter((o) => o.n)
      .map((o) => ({ ...o, c: CAPI[o.u], bx: X(MP.c[CAPI[o.u]][0]), by: Y(MP.c[CAPI[o.u]][1]), x: 0, y: 0, h: 0, alvo: 0 }));
    $("qd").innerHTML =
      `<svg class="rl" width="${W}" height="${H}"><g transform="${tr}">${Object.entries(MP.e)
        .map(([u, [, d]]) => `<path class="uh" data-uf="${u}" d="${d}"/>`)
        .join("")}</g></svg>` +
      TR.map((o) => `<strong class="tr" data-tr="${o.u}"></strong>`).join("") +
      '<div id="cd9"></div>' +
      (mb ? "" : `<div id="rg9" style="left:${(A.x + 2).toFixed(0)}px;bottom:${(H - A.y - A.h + 6).toFixed(0)}px"></div>`) +
      Object.keys(MP.e)
        .filter((u) => u != "DF")
        .map((u) => `<em class="sg9" data-sg="${u}">${u}</em>`)
        .join("");
    M9.sl = [...$("qd").querySelectorAll(".sg9")];
    M9.rg = "";
    M9.uf = null;
    metrica(met);
    torres(0);
  };
  /* a mesma câmera do CSS (perspective, rotateX, rotateZ), para os pontos assentarem no mapa */
  let gi9 = 0,
    in9 = 0,
    ar9 = null;
  const PE9 = 2300,
    cam9 = () => {
      const t = calmo ? 0 : an2,
        a = ((50 - 24 * M9.f) * Math.PI) / 180 + in9,
        z = gi9 + (calmo ? -0.08 : 0.15 * (1 - 0.6 * M9.f) * Math.sin(t / 4600));
      M9.ca = Math.cos(a);
      M9.sa = Math.sin(a);
      M9.cz = Math.cos(z);
      M9.sz = Math.sin(z);
      M9.kz = Math.sqrt(M9.k);
      const c = `perspective(${PE9}px) rotateX(${a}rad) rotateZ(${z}rad)`;
      for (const e of [...$("mb").children, $("qd").querySelector(".rl")])
        if (e) {
          e.style.transformOrigin = `${M9.cx}px ${M9.cy}px`;
          e.style.transform = c + (e.dataset.h ? ` translateZ(${e.dataset.h}px)` : "");
        }
    },
    tela9 = (x, y, h = 0) => {
      const a = (x - M9.x) * M9.k,
        b = (y - M9.y) * M9.k,
        u = a * M9.cz - b * M9.sz,
        v = a * M9.sz + b * M9.cz,
        q = PE9 / Math.max(300, PE9 - v * M9.sa - h * M9.ca);
      return [M9.cx + u * q, M9.cy + (v * M9.ca - h * M9.sa) * q, q];
    },
    alt9 = (c) => {
      const o = M9.cs[M9.ic.get(c)];
      return o ? (o.n * (1 - M9.pm) + o.v * M9.pm) * M9.hx * M9.kz : 0;
    },
    raio9 = (n) => ((2 * Math.pow(n, 0.3) * M9.s) / 0.33) * M9.kz,
    /* cor pela altura: azul no chão, ciano na encosta, dourado no pico */
    rampa9 = [
      [0.16, 0.34, 0.72],
      [0.32, 0.58, 0.95],
      [0.72, 0.86, 1],
      [1, 0.68, 0.42],
      [1, 0.92, 0.82],
    ],
    cor8 = (t, o) => {
      const q = Math.max(0, Math.min(3.999, t * 4)),
        i = q | 0,
        f = q - i;
      for (let n = 0; n < 3; n++) o[n] = rampa9[i][n] + (rampa9[i + 1][n] - rampa9[i][n]) * f;
      return o;
    },
    poe9 = () => {
      if (!CP || !M9) return;
      cam9();
      const g = CP.geometry.attributes,
        B9 = g.b.array,
        K9 = g.k.array,
        O9 = g.ob.array,
        Z9 = g.zb.array,
        w0 = (dist() * 2 * Math.tan((17 * Math.PI) / 180)) / H,
        ox = W / 2 + (window._x || 0),
        oy = H / 2,
        { p, k, pm, f, uf, cx, cy, ca, sa, cz, sz, kz, hx, cs, gr } = M9,
        T9 = calmo ? 0 : an2 / 1000,
        zb = (M9.mb ? 1.5 : 2.25) * Math.pow(k, 0.26) * M9.px,
        te = met == "v" ? 1 : 0,
        [dx, dy] = M9.df,
        c3 = [0, 0, 0],
        es = (M9.s / 0.36) * kz;
      /* altura e largura de cada pico agora */
      for (const c of cs) {
        const q = c.n * (1 - pm) + c.v * pm;
        c.h = q * hx * kz;
        c.z = (6.5 - 2.6 * f + 27 * Math.sqrt(q)) * es;
        c.X = (c.x - M9.x) * k;
        c.Y = (c.y - M9.y) * k;
      }
      const D = cs[M9.ic.get(CAPI.DF)],
        hr = 1 / (Math.max(...cs.map((c) => c.h), 40) * 0.98);
      const poe = (i, a, b, h, t, luz, al, z0) => {
        const u = a * cz - b * sz,
          l = a * sz + b * cz,
          q = PE9 - l * sa - h * ca,
          z = PE9 / Math.max(300, q);
        B9[i * 3] = (cx + u * z - ox) * w0;
        B9[i * 3 + 1] = (oy - cy - (l * ca - h * sa) * z) * w0;
        cor8(t, c3);
        for (let n = 0; n < 3; n++) K9[i * 3 + n] = c3[n] + (1 - c3[n]) * Math.min(0.85, luz);
        O9[i] = q < 300 ? 0 : al;
        Z9[i] = zb * z * z0;
      };
      /* pulso que sai de Brasília e corre pelo chão */
      const pul = calmo ? -1e4 : (T9 * 95) % 900;
      for (let i = 0; i < p.length; i++) {
        const o = p[i],
          w = o.sg ? Math.max(0, Math.min(1, te ? pm * 1.6 - o.h * 0.6 : 1 - ((1 - pm) * 1.6 - o.h * 0.6))) : pm,
          e = w * w * (3 - 2 * w),
          v = o.sg ? Math.sin(Math.PI * e) : 0,
          A = cs[o.ia],
          B = cs[o.ib],
          r = o.q9 || (o.q9 = Math.sqrt(-2 * Math.log(1 - 0.965 * o.q * o.q))),
          gi = o.t + T9 * (0.1 + 0.12 / (0.4 + r));
        const co = Math.cos(gi) * r,
          si = Math.sin(gi) * r,
          ex = Math.exp((-r * r) / 2),
          zz = A.z * (1 - e) + B.z * e;
        let a = A.X * (1 - e) + B.X * e + co * zz,
          b = A.Y * (1 - e) + B.Y * e + si * zz,
          hc = A.h * (1 - e) + B.h * e,
          h = hc * ex * (1 + 0.05 * Math.sin(gi * 3 + r * 4 + T9 * 0.8)) + 1.5,
          luz = 0,
          t = 0.24 + h * hr * 0.8,
          al = 0.86,
          z0 = 1;
        if (v) {
          const d = Math.hypot(B.X - A.X, B.Y - A.Y);
          h += v * d * (0.16 + 0.2 * o.h);
          luz = v * 0.35;
        } else if (!calmo && o.ia != null && (e ? o.ub : o.ua) != "DF") {
          const c = ((T9 / 13 + o.h * 7.13) % 1) / 0.17;
          if (c < 1) {
            const q = c * c * (3 - 2 * c),
              d = Math.hypot(a - D.X, b - D.Y);
            a = D.X + (a - D.X) * q;
            b = D.Y + (b - D.Y) * q;
            h = h * q + D.h * 0.96 * (1 - q) + Math.sin(Math.PI * q) * (d * 0.16 + 6);
            t = 0.95 - 0.5 * q;
            luz = 0.4 * Math.sin(Math.PI * q);
            z0 = 1.15;
          }
        }
        const de = uf ? (o.ua == uf ? 1 - e : 0) + (o.ub == uf ? e : 0) : 1;
        poe(i, a, b, h, t, luz, al * (1 - f * 0.93 * (1 - de)), z0);
      }
      const n = p.length;
      for (let i = 0; i < gr.length; i++) {
        const o = gr[i],
          a = (o.x - M9.x) * k,
          b = (o.y - M9.y) * k,
          h = (o.hn * (1 - pm) + o.hv * pm) * kz,
          q = Math.max(0, 1 - Math.abs((o.d / M9.s) * 0.36 - pul) / 46),
          on = calmo ? 0 : 1.4 * Math.sin(o.x * 0.03 + o.y * 0.021 - T9 * 1.2);
        poe(
          n + i,
          a,
          b,
          h + on + q * q * 5,
          0.02 + h * hr * 0.8 + q * 0.34,
          q * q * 0.25,
          (0.62 + q * 0.35) * (uf && uf != o.u ? 1 - f * 0.9 : 1),
          0.82,
        );
      }
      g.b.needsUpdate = g.k.needsUpdate = g.ob.needsUpdate = g.zb.needsUpdate = true;
    },
    /* enquadra o estado escolhido */
    mira9 = () => {
      if (!uf9) return { k: 1, x: M9.cx, y: M9.cy };
      const e = $("qd").querySelector(`.uh[data-uf="${uf9}"]`);
      if (!e) return { k: 1, x: M9.cx, y: M9.cy };
      const b = e.getBBox(),
        q = M9.s,
        k = Math.max(1.5, Math.min(uf9 == "DF" ? 4 : 5.5, 0.74 * Math.min(M9.A.w / (b.width * q), (M9.A.h * 1.12) / (b.height * q))));
      return { k, x: M9.x0 + (b.x + b.width / 2) * q, y: M9.y0 + (b.y + b.height / 2) * q };
    },
    cidades9 = () => {
      const c = $("cd9");
      if (!c) return;
      if (!uf9) {
        c.innerHTML = "";
        M9.ci = [];
        return;
      }
      const q = met == "v" ? M9.vc9 : M9.nc,
        l = [...M9.nc.keys()].filter((c) => MP.c[c][2] == uf9).sort((a, b) => q.get(b) - q.get(a));
      M9.ci = l;
      c.innerHTML = l
        .slice(0, M9.mb ? 4 : 7)
        .map(
          (c) =>
            `<em class="ci9" data-ci="${c}"><b>${esc(MP.c[c][3])}</b> ${met == "v" ? mi(M9.vc9.get(c)) : pl(M9.nc.get(c), "contrato")}</em>`,
        )
        .join("");
    },
    torres = (q) => {
      if (!TR.length || !M9) return;
      if (rodando && metA && !uf9 && mix == 1) {
        metT += q;
        if (metT > 6500) {
          metT = 0;
          metrica(met == "v" ? "n" : "v");
          $("pr").classList.remove("entra");
          texto();
        }
      }
      const ja = calmo || !q,
        te = met == "v" ? 1 : 0,
        m = mira9(),
        z = ja ? 1 : 1 - Math.exp(-q / 240),
        vai = (a, b, t) => (Math.abs(b - a) < t ? b : a + (b - a) * z),
        a0 = [M9.pm, M9.k, M9.x, M9.y, M9.f].join();
      if (uf9) M9.uf = uf9;
      if (mix == 1 || ja) M9.pm = ja ? te : M9.pm + Math.max(-q / 1900, Math.min(q / 1900, te - M9.pm));
      M9.k = vai(M9.k, m.k, 0.002);
      M9.x = vai(M9.x, m.x, 0.1);
      M9.y = vai(M9.y, m.y, 0.1);
      M9.f = vai(M9.f, uf9 ? 1 : 0, 0.01);
      if (!M9.f) M9.uf = null;
      const id = uf9 + met;
      if (M9.id != id || (!$("cd9").children.length && uf9)) {
        M9.id = id;
        cidades9();
      }
      const mu = M9.suja || a0 != [M9.pm, M9.k, M9.x, M9.y, M9.f].join() || M9.ft != uf9;
      M9.ft = uf9;
      if (!mu && M9.lb == met + EX?.mb && (calmo || (!rodando && !ar9 && !M9.gira))) return;
      const re = mu || M9.lb != met + EX?.mb;
      M9.gira = false;
      M9.suja = false;
      M9.lb = met + EX?.mb;
      poe9();
      if (re) {
        const tr = `matrix(${M9.s * M9.k},0,0,${M9.s * M9.k},${(M9.x0 - M9.x) * M9.k + M9.cx},${(M9.y0 - M9.y) * M9.k + M9.cy})`;
        $("mb")
          .querySelectorAll(".su")
          .forEach((g) => g.setAttribute("transform", tr));
        $("qd").querySelector(".rl>g")?.setAttribute("transform", tr);
        $("mb")
          .querySelectorAll("[data-u9]")
          .forEach((p) => p.classList.toggle("ap", !!uf9 && p.dataset.u9 != uf9));
      }
      const so = [...TR].sort((a, b) => (met == "v" ? b.pv - a.pv : b.pn - a.pn)),
        mostra = uf9
          ? new Set()
          : new Set(
              so
                .slice(0, EX?.mb ? 3 : met == "v" ? 6 : 9)
                .filter((o) => (met == "v" ? o.pv : o.pn) >= (met == "v" ? 0.003 : 0.024))
                .map((o) => o.u),
            );
      const poe = (e, x, y) => {
          e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
        },
        lado = (e, c, ops, oc) => {
          const D9 = c == CAPI.DF,
            [x, y, q] = tela9(X9(c), Y9(c)),
            yt = tela9(X9(c), Y9(c), alt9(c))[1] - 3,
            h = M9.sg((M9.nc.get(c) * (1 - M9.pm) + (M9.nv.get(c) || 0) * M9.pm) / M9.n) * M9.kz * (1.5 - 0.6 * M9.f) * q + 5,
            w = e._w || (e._w = e.offsetWidth),
            A = M9.A,
            bE = !uf9 && !D9 && (e._b || (e._b = $("qd").querySelector(`.uh[data-uf="${MP.c[c][2]}"]`)?.getBBox())),
            bx = (k) => tela9(M9.x0 + (bE.x + bE.width * k) * M9.s, M9.y0 + (bE.y + bE.height * 0.5) * M9.s),
            l = [
              bE ? [bx(1)[0] + 9, bx(1)[1] - 11] : [x + h, (y + yt) / 2 - 11],
              bE ? [bx(0)[0] - w - 7, bx(0)[1] - 11] : [x - h - w, (y + yt) / 2 - 11],
              [x - w / 2, yt - 28],
              [x - w / 2, y + 8],
              ((m) => [m[0] - w / 2, m[1] - 11])(tela9(...(M9.ce[MP.c[c][2]] || [0, 0]))),
            ],
            ok = ([a, b]) =>
              a > A.x &&
              a + w < A.x + A.w &&
              b > A.y - 6 &&
              b + 22 < A.y + A.h &&
              !oc.some((o) => a < o[2] && a + w > o[0] && b < o[3] && b + 22 > o[1]);
          if (re || e._i == null) {
            const z = e._i;
            e._i = z != null && z >= 0 && ok(l[z]) ? z : (ops.find((i) => ok(l[i])) ?? -1);
          }
          const o = l[e._i];
          e.style.visibility = o ? "" : "hidden";
          if (o) {
            poe(e, ...o);
            oc.push([o[0], o[1], o[0] + w, o[1] + 22], [x - h + 5, yt, x + h - 5, y + 4]);
          }
        },
        oc = [];
      so.forEach((o) => {
        const e = $("qd").querySelector(`[data-tr="${o.u}"]`);
        if (!e) return;
        const v = mostra.has(o.u);
        if (e.hidden != !v) e.hidden = !v;
        if (!v) return;
        const t = `<b>${pc1(met == "v" ? o.pv : o.pn)}</b> ${o.u == "DF" ? "Brasília" : EX.mb ? o.u : nomeUF(o.u)}`;
        if (e._t != t) {
          e.innerHTML = e._t = t;
          e._w = 0;
          e._i = null;
        }
        lado(
          e,
          o.c,
          o.u == "DF"
            ? [2, 0]
            : "MG SP PR BA RS MS MT GO PA AM MA PI TO CE".includes(o.u) && !EX.mb
              ? [4, 0, 3]
              : "MG SP PR MS MT GO".includes(o.u)
                ? [1, 0, 3]
                : [0, 1, 3],
          oc,
        );
      });
      if (uf9)
        $("cd9")
          .querySelectorAll(".ci9")
          .forEach((e) => lado(e, +e.dataset.ci, [0, 1, 2, 3], oc));
      /* sigla no chão dos outros estados */
      const mg = $("qd").classList.contains("on") || 1;
      M9.sl?.forEach((e) => {
        const u = e.dataset.sg,
          [x, y] = tela9(...M9.ce[u]),
          w = EX?.mb ? 16 : 20,
          ob = uf9 ? 1 : oc.some((o) => x - w / 2 < o[2] && x + w / 2 > o[0] && y - 8 < o[3] && y + 8 > o[1]) || mostra.has(u);
        const v = ob ? "hidden" : "";
        if (e.style.visibility !== v) e.style.visibility = v;
        if (!ob) {
          oc.push([x - w / 2, y - 7, x + w / 2, y + 7]);
          poe(e, x - w / 2, y - 9);
        }
      });
      const rg = $("rg9");
      if (rg) {
        const ch = uf9 ? "x" : met;
        if (M9.rg !== ch) {
          M9.rg = ch;
          rg.hidden = !!uf9;
          if (!uf9) {
            const G9 = {
                Norte: "AC AM AP PA RO RR TO",
                Nordeste: "AL BA CE MA PB PE PI RN SE",
                "Centro-Oeste": "DF GO MS MT",
                Sudeste: "ES MG RJ SP",
                Sul: "PR RS SC",
              },
              l = Object.entries(G9)
                .map(([n, u]) => [
                  n,
                  ...["pv", "pn"].map((q) => TR.filter((o) => u.split(" ").includes(o.u)).reduce((a, o) => a + o[q], 0)),
                ])
                .sort((a, b) => b[met == "v" ? 1 : 2] - a[met == "v" ? 1 : 2]);
            rg.innerHTML = `<table><thead><tr><th>Por região</th><th${met == "v" ? ' class="at9"' : ""}>valor</th><th${met == "n" ? ' class="at9"' : ""}>contratos</th></tr></thead><tbody>${l.map((o) => `<tr><td>${o[0]}</td><td${met == "v" ? ' class="at9"' : ""}>${pc1(o[1])}</td><td${met == "n" ? ' class="at9"' : ""}>${pc1(o[2])}</td></tr>`).join("")}</tbody></table>`;
          }
        }
      }
    },
    X9 = (c) => M9.x0 + MP.c[c][0] * M9.s,
    Y9 = (c) => M9.y0 + MP.c[c][1] * M9.s,
    /* cidade ou estado sob o ponteiro */
    cid8 = (px, py) => {
      if (!uf9 || !M9.ci) return null;
      let m = 26,
        a = null;
      M9.ci.forEach((c) => {
        const [x, y] = tela9(X9(c), Y9(c)),
          [, yt] = tela9(X9(c), Y9(c), alt9(c)),
          d = Math.max(0, Math.hypot(x - px, py - Math.max(yt, Math.min(y, py))) - raio9((met == "v" ? M9.nv : M9.nc).get(c) || 0));
        if (d < m) {
          m = d;
          a = c;
        }
      });
      return a;
    },
    diz8 = (e) => {
      const t = $("tt"),
        b = el.getBoundingClientRect(),
        px = e.clientX - b.left,
        py = e.clientY - b.top,
        alv = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".uh,.ci9"),
        c = alv?.dataset.ci ? +alv.dataset.ci : alv ? cid8(px, py) : null;
      let h = "";
      if (c != null) {
        const g = {};
        K.forEach((k) => {
          if (k.fim >= HOJE && cid9(k) == c) g[k.u] = (g[k.u] || 0) + k.v;
        });
        const o = Object.entries(g).sort((a, b) => b[1] - a[1])[0];
        h = `<b>${esc(MP.c[c][3])}</b>${pl(M9.nc.get(c), "contrato")}, ${mi(M9.vc9.get(c))}<br>mais em ${esc(U[o[0]].n)}: ${mi(o[1])}`;
      } else if (alv?.dataset.uf && alv.dataset.uf != uf9) {
        const o = porUF()[alv.dataset.uf];
        h = `<b>${nomeUF(o.u)}</b>${o.n ? `${pl(o.n, "contrato")}, ${mi(o.v)}<br>em ${pl(o.c.size, "cidade")}` : "nenhum contrato"}`;
      }
      t.hidden = !h;
      if (!h) return false;
      t.innerHTML = h;
      const w = t.offsetWidth,
        z = t.offsetHeight;
      t.style.left =
        Math.max(
          (window._l || 0) + 4,
          Math.min(W - (window._r || 0) - w - 8, px + 16 + w > W - (window._r || 0) - 8 ? px - w - 16 : px + 16),
        ) + "px";
      t.style.top = Math.max(M9.A.y, Math.min(M9.A.y + M9.A.h - z, py + 14)) + "px";
      return c != null;
    };
  const abreUF = (u) => {
    para();
    $("pr").classList.remove("entra");
    uf9 = uf9 === u ? null : u;
    metA = false;
    if (uf9 && met == "v") metrica("n");
    texto();
    if (innerWidth <= 900 && uf9) $("ti").scrollIntoView({ behavior: calmo ? "auto" : "smooth" });
    if (calmo) desenha(0);
  };
  let per = null,
    DIAS = new Map(),
    an2 = 0,
    rv = 1,
    va = 0,
    EX = null,
    SO = [],
    B = "con",
    alvo = "con",
    CT = [],
    CP = null,
    jan = 90;
  let matV,
    CV9 = null,
    dt9 = false,
    an9 = "",
    es9 = 0,
    ks9 = null,
    de9 = null;
  /* estado visível de cada contrato no instante da troca */
  let gg9 = 0,
    gt9 = 0;
  const PR9 = 2600,
    G3 = { ca: 0.82, sa: 0.574, cz: 1, sz: 0 },
    pj9 = (x, y, h = 0, g = G3) => {
      const a = x - EX.cx,
        b = y - EX.cy,
        u = a * g.cz - b * g.sz,
        v = a * g.sz + b * g.cz,
        q = PR9 / (PR9 - v * g.sa - h * g.ca);
      return [EX.cx + u * q, EX.cy + (v * g.ca - h * g.sa) * q];
    },
    G0 = { ca: Math.cos(0.72), sa: Math.sin(0.72), cz: 1, sz: 0 },
    gira9 = () => {
      if (!EX || !EX.r0) return;
      const t = calmo ? 0 : an2,
        a = Math.max(0.35, Math.min(1, 0.72 + gt9 + (calmo ? 0 : 0.07 * Math.sin(t / 3900)))),
        z = gg9 + (calmo ? 0 : 0.06 * Math.sin(t / 5300));
      G3.ca = Math.cos(a);
      G3.sa = Math.sin(a);
      G3.cz = Math.cos(z);
      G3.sz = Math.sin(z);
      G3.c = `perspective(${PR9}px) rotateX(${a.toFixed(4)}rad) rotateZ(${z.toFixed(4)}rad)`;
      const D = $("qd");
      const rl = D.querySelector(".rl");
      if (rl) rl.style.transform = G3.c;
      const G9 = Math.PI / 180;
      D.querySelectorAll("[data-g]").forEach((e) => {
        const g = +e.dataset.g * G9,
          q = +e.dataset.r,
          x = EX.cx + Math.sin(g) * q,
          y = EX.cy - Math.cos(g) * q,
          ah = +e.dataset.h || 0,
          m = pj9(x, y, ah),
          o = pj9(x, y, ah, G0);
        {
          const t = e.offsetHeight / 2 + 1,
            a = EX.y + t,
            b = EX.y + EX.h - t + 6;
          if (e.classList.contains("mn")) m[1] = Math.max(a, Math.min(b, m[1]));
        }
        e.style.translate = `${(m[0] - o[0]).toFixed(1)}px ${(m[1] - o[1]).toFixed(1)}px`;
      });
      D.querySelectorAll(".eg9").forEach((e) => {
        const q = EX.eng?.[+e.dataset.e];
        if (!q) return;
        const h = EX.mb ? 5 : 9,
          m = pj9(q.x, q.y, h),
          o = pj9(q.x, q.y, h, G0);
        e.style.translate = `${(m[0] - o[0]).toFixed(1)}px ${(m[1] - o[1]).toFixed(1)}px`;
      });
      solido9();
    };
  /* anel central: a volta completa é tudo o que vence em 360 dias */
  const anel9 = (g, P) => {
    const q = EX.r0 * 0.86,
      e = Math.max(3, EX.r0 * 0.055),
      h = EX.mb ? 2 : 4,
      arco = (f0, f1, c, w, l) => {
        if (f1 - f0 < 0.0015) return;
        const n = Math.max(2, Math.ceil((f1 - f0) * 150));
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const [x, y] = P((f0 + ((f1 - f0) * i) / n) * 360, q, l ?? h);
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.strokeStyle = c;
        g.lineWidth = w;
        g.stroke();
      };
    g.lineCap = "butt";
    arco(0, 1, "rgba(150,185,245,.17)", e);
    g.lineCap = "round";
    if (TQ.b > TQ.a + 0.004) arco(TQ.a, TQ.b, "rgb(88,132,205)", e);
    arco(0, TQ.a, "rgb(255,158,84)", e);
    const t = Math.max(TQ.a, TQ.b);
    if (t > 0.004) {
      const [x, y] = P(t * 360, q, h),
        z = g.createRadialGradient(x, y, 0, x, y, e * 2.6);
      z.addColorStop(0, "rgba(255,255,255,.85)");
      z.addColorStop(0.3, "rgba(255,226,196,.4)");
      z.addColorStop(1, "rgba(255,200,150,0)");
      g.fillStyle = z;
      g.beginPath();
      g.arc(x, y, e * 2.6, 0, 7);
      g.fill();
    }
    g.lineCap = "butt";
  };
  const cor9 = (c, f, a = 1) => `rgba(${c.map((x) => Math.min(255, Math.round(x * f))).join()},${a})`,
    solido9 = () => {
      const cv = $("cv9");
      if (!cv || !EX || !EX.bl) return;
      const dp = Math.min(2, devicePixelRatio || 1);
      if (cv.width != Math.round(W * dp) || cv.height != Math.round(H * dp)) {
        cv.width = Math.round(W * dp);
        cv.height = Math.round(H * dp);
      }
      const g = cv.getContext("2d");
      g.setTransform(dp, 0, 0, dp, 0, 0);
      g.clearRect(0, 0, W, H);
      const { cx, cy, r0, RO, mb } = EX,
        R = Math.PI / 180,
        P = (d, q, h) => pj9(cx + Math.sin(d * R) * q, cy - Math.cos(d * R) * q, h),
        tr = (l, f, k, w = 1) => {
          g.beginPath();
          l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
          g.closePath();
          if (f) {
            g.fillStyle = f;
            g.fill();
          }
          if (k) {
            g.strokeStyle = k;
            g.lineWidth = w;
            g.stroke();
          }
        },
        ro = (q, h, n = 120) => Array.from({ length: n }, (_, i) => P((i * 360) / n, q, h)),
        RB = RO + (mb ? 2 : 3),
        es = mb ? 9 : 16;
      /* engrenagens: mesmo passo de dente, por isso encaixam e giram juntas */
      const RP = RO * EX.KP,
        ad = RP * 0.034,
        giro = (EX.gr = EX.ang ?? EX.gr ?? 0),
        dente = (x0, y0, q0, N, th, z) => {
          const o = [],
            p = 360 / N;
          for (let i = 0; i < N; i++)
            for (const [f, k] of [
              [-0.27, -1],
              [-0.13, 1],
              [0.13, 1],
              [0.27, -1],
            ]) {
              const a = (th + (i + f) * p) * R,
                q = q0 + k * ad;
              o.push(pj9(x0 + Math.sin(a) * q, y0 - Math.cos(a) * q, z));
            }
          return o;
        },
        corpo = (x0, y0, q0, N, th) => {
          const b = dente(x0, y0, q0, N, th, -es),
            t = dente(x0, y0, q0, N, th, 0),
            n = t.length;
          for (let i = 0; i < n; i++) {
            const j = (i + 1) % n,
              ar = (b[j][0] - b[i][0]) * (t[j][1] - b[i][1]) - (b[j][1] - b[i][1]) * (t[j][0] - b[i][0]);
            if (ar >= 0) continue;
            const l = Math.atan2(b[j][1] - b[i][1], b[j][0] - b[i][0]),
              f = 0.35 + 0.65 * Math.max(0, Math.cos(l + Math.PI - 0.5));
            tr([b[i], b[j], t[j], t[i]], `rgb(${Math.round(18 + 58 * f)},${Math.round(32 + 88 * f)},${Math.round(74 + 128 * f)})`);
          }
          const c = pj9(x0, y0, 0),
            z = g.createLinearGradient(c[0] - q0, c[1] - q0, c[0] + q0, c[1] + q0);
          z.addColorStop(0, "#2c4684");
          z.addColorStop(0.5, "#14234f");
          z.addColorStop(1, "#1f3569");
          tr(t, z, "rgba(168,200,255,.55)", 1);
        },
        anel = (x0, y0, q, h = 0, n = 72) =>
          Array.from({ length: n }, (_, i) => {
            const a = (i * 2 * Math.PI) / n;
            return pj9(x0 + Math.sin(a) * q, y0 - Math.cos(a) * q, h);
          });
      EX.eng.forEach((e, k) => {
        const u = ((e.f - giro) * 72) / 360,
          th = e.f + 180 - ((0.5 - u) * 360) / e.N,
          q1 = e.R * 0.84,
          q0 = e.R * 0.66,
          hh = mb ? 5 : 9;
        corpo(e.x, e.y, e.R, e.N, th);
        tr(anel(e.x, e.y, e.R * 0.89), "#0a1433", "rgba(150,185,245,.3)");
        /* anel de dados, em relevo, gira com a engrenagem */
        let a0 = th;
        const fs = [];
        e.p.forEach((x, i) => {
          const a1 = a0 + x.p * 360,
            c = k
              ? i
                ? [52, 74, 128]
                : [214, 232, 255]
              : [
                  [255, 158, 84],
                  [214, 122, 62],
                  [160, 90, 50],
                  [52, 74, 128],
                ][i];
          const m = Math.max(1, Math.ceil((a1 - a0) / 6));
          for (let y = 0; y < m; y++) {
            const d0 = a0 + ((a1 - a0) * y) / m + (y ? 0 : 0.8),
              d1 = a0 + ((a1 - a0) * (y + 1)) / m - (y == m - 1 ? 0.8 : 0);
            if (d1 <= d0) continue;
            const am9 = ((d0 + d1) / 2) * R;
            fs.push({ p: Math.sin(am9) * G3.sz - Math.cos(am9) * G3.cz, d0, d1, c, h: i == e.p.length - 1 ? hh * 0.35 : hh });
          }
          a0 = a1;
        });
        const Q = (d, q, z) => pj9(e.x + Math.sin(d * R) * q, e.y - Math.cos(d * R) * q, z);
        fs.sort((a, b) => a.p - b.p).forEach((o) => {
          for (const [q, s] of [
            [q1, 1],
            [q0, -1],
          ]) {
            const w = [Q(o.d0, q, 0), Q(o.d1, q, 0), Q(o.d1, q, o.h), Q(o.d0, q, o.h)],
              ar = (w[1][0] - w[0][0]) * (w[2][1] - w[0][1]) - (w[1][1] - w[0][1]) * (w[2][0] - w[0][0]);
            if (ar * s < 0) tr(w, cor9(o.c, 0.5), cor9(o.c, 0.5), 0.6);
          }
          tr([Q(o.d0, q0, o.h), Q(o.d0, q1, o.h), Q(o.d1, q1, o.h), Q(o.d1, q0, o.h)], cor9(o.c, 1), cor9(o.c, 1), 0.6);
        });
        tr(anel(e.x, e.y, q0 * 0.96), "#081028", "rgba(150,185,245,.25)");
      });
      corpo(cx, cy, RP, 72, giro);
      const ci = ro(RB, 0);
      tr(ci, "#070d24");
      const g2 = g.createRadialGradient(cx, cy - RO * 0.12, r0 * 0.5, cx, cy, RB);
      g2.addColorStop(0, "rgba(46,78,158,.5)");
      g2.addColorStop(0.6, "rgba(18,32,78,.5)");
      g2.addColorStop(1, "rgba(8,15,42,.6)");
      tr(ci, g2, "rgba(176,206,255,.45)", 1.1);
      /* graduação */
      g.lineWidth = 1;
      EX.an.forEach((q) => tr(ro(q, 0), null, "rgba(150,185,245,.17)"));
      EX.ms.forEach((d) => {
        const a = P(d, r0 - 3, 0),
          b = P(d, RO, 0);
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(...b);
        g.strokeStyle = "rgba(150,185,245,.16)";
        g.stroke();
      });
      for (let d = 0; d < 360; d += 5) {
        const m = d % 30 == 0,
          a = P(d, RB - (m ? 9 : 5), 0),
          b = P(d, RB - 2, 0);
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(...b);
        g.strokeStyle = m ? "rgba(215,230,255,.75)" : "rgba(170,200,250,.32)";
        g.lineWidth = m ? 1.6 : 1;
        g.stroke();
      }
      /* rastro e ponteiro */
      const an = EX.ang;
      if (an != null) {
        for (let i = 0; i < 14; i++) {
          const a = an - i * 2.6,
            b = a - 2.7;
          if (b < -3) break;
          tr([P(a, r0, 1), P(a, RO, 1), P(b, RO, 1), P(b, r0, 1)], `rgba(255,226,170,${0.2 * (1 - i / 14) ** 1.4})`);
        }
      }
      /* poço onde a esfera assenta */
      tr(ro(r0 - 2, 0), "#030716", "rgba(140,180,250,.35)");
      const bl = [],
        cresce = Math.min(1, Math.max(0, (mix - 0.55) / 0.45)),
        pa = +($("va")?.dataset.b ?? -1),
        liga = $("va") && !$("va").hidden,
        luz = [-0.45, -0.6];
      const bloco = (d0, d1, q0, q1, h, c, al, z = 0) => {
        const v = [
            [d0, q0],
            [d0, q1],
            [d1, q1],
            [d1, q0],
          ],
          b = v.map(([d, q]) => P(d, q, z)),
          t = v.map(([d, q]) => P(d, q, z + h));
        const m = ((d0 + d1) / 2) * R,
          mq = (q0 + q1) / 2,
          X = Math.sin(m) * mq,
          Y = -Math.cos(m) * mq;
        bl.push({
          p: X * G3.sz + Y * G3.cz,
          f() {
            [
              [0, 1],
              [1, 2],
              [2, 3],
              [3, 0],
            ]
              .map(([i, j]) => {
                const s = [b[i], b[j], t[j], t[i]],
                  ar = (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[1][1] - s[0][1]) * (s[2][0] - s[0][0]);
                return { s, ar, k: i };
              })
              .filter((o) => o.ar < 0)
              .forEach((o) => {
                const l = Math.atan2(o.s[1][1] - o.s[0][1], o.s[1][0] - o.s[0][0]);
                const gd = g.createLinearGradient(0, o.s[2][1], 0, o.s[0][1] + 1),
                  f = 0.42 + 0.2 * Math.abs(Math.cos(l + 0.6));
                gd.addColorStop(0, cor9(c, f + 0.12, al));
                gd.addColorStop(1, cor9(c, f * 0.55, al));
                tr(o.s, gd);
              });
            tr(t, cor9(c, 1, al), cor9(c, 1.35, al * 0.75), 0.8);
          },
        });
      };
      const am = [255, 158, 84],
        ve = [88, 132, 205],
        cl = [255, 236, 216];
      EX.bl.forEach((o) => {
        const fo = per != null && (per[0] == "b" ? o.b != +per.slice(1) : lugarDia(o.b * 5 + 3)[0] != +per.slice(1)),
          ac = liga && pa == o.b;
        bloco(
          o.b * 5 + 0.45,
          o.b * 5 + 4.55,
          r0,
          r0 + o.c * (0.35 + 0.65 * cresce),
          o.h * cresce,
          ac ? cl : (o.b + 1) * 5 <= jan ? am : ve,
          fo ? 0.14 : 1,
        );
      });
      if (an != null) bloco(an - 0.35, an + 0.35, r0, RO, mb ? 5 : 8, [255, 255, 255], 1);
      bl.sort((a, b) => a.p - b.p).forEach((o) => o.f());
      if (TQ) anel9(g, P);
      /* o que vence se solta do bloco e entra no anel */
      if (an != null && !calmo)
        EX.go.forEach((o) => {
          const u = Math.min(1, (sf9 - o.d) / 9);
          if (u <= 0 || u >= 1) return;
          const [x, y] = P(o.g, o.q, o.h),
            e = u * u,
            A9 = P(parte9(o.d) * 360, EX.r0 * 0.86, 4),
            X = x + (A9[0] - x) * e,
            Y = y + (A9[1] - y) * e;
          g.globalAlpha = u > 0.85 ? (1 - u) / 0.15 : 1;
          g.fillStyle = o.d <= jan ? "#ffc79c" : "#b5cdf5";
          g.beginPath();
          g.arc(X, Y, mb ? 1 : 1.4, 0, 7);
          g.fill();
        });
      g.globalAlpha = 1;
      $("qd").classList.add("d4");
    };
  const agora9 = () => {
      if (!CP || !ks9) return null;
      const g = CP.geometry.attributes,
        e = ease(),
        v = (a, b, i) => g[a].array[i] + (g[b].array[i] - g[a].array[i]) * e;
      return new Map(
        ks9.map((k, i) => [
          k,
          {
            p:
              B == "ven" && EX?.r0
                ? (() => {
                    const c = matC.uniforms.gc.value,
                      f = G3,
                      p = [0, 1, 2].map((j) => g.b.array[i * 3 + j]),
                      X = p[0] - c.x,
                      Y = c.y - p[1],
                      a = X * f.cz - Y * f.sz,
                      b = X * f.sz + Y * f.cz,
                      h = c.w / 2,
                      z = c.z / (c.z - b * f.sa - h * f.ca),
                      q = [c.x + a * z, c.y - (b * f.ca - h * f.sa) * z, 0];
                    return q.map((x, j) => g.position.array[i * 3 + j] + (x - g.position.array[i * 3 + j]) * e);
                  })()
                : [0, 1, 2].map((j) => v("position", "b", i * 3 + j)),
            z: v("z", "zb", i),
            o: v("o", "ob", i),
            c: [0, 1, 2].map((j) => (dt9 ? v("ka", "k", i * 3 + j) : g.k.array[i * 3 + j])),
          },
        ]),
      );
    },
    solta9 = () => {
      if (CV9) {
        S.remove(CV9);
        CV9.geometry.dispose();
        CV9 = null;
      }
    },
    /* fim da passagem: o ponto de partida volta a ser o fornecedor na rede */
    volta9 = () => {
      if (!dt9) return;
      dt9 = false;
      solta9();
      const g = CP.geometry.attributes;
      ks9.forEach((k, i) => {
        g.position.array.set(F[k.f].p, i * 3);
        g.z.array[i] = 0.05;
        g.o.array[i] = 0;
      });
      ["position", "z", "o"].forEach((q) => (g[q].needsUpdate = true));
    },
    liga9 = (l) => {
      ks9 = l;
      const a = de9;
      de9 = null;
      if (!a) {
        if (dt9) {
          dt9 = false;
          solta9();
          mix = 1;
        }
        return;
      }
      const g = CP.geometry.attributes,
        ka = new Float32Array(l.length * 3);
      l.forEach((k, i) => {
        const o = a.get(k);
        a.delete(k);
        g.position.array.set(o ? o.p : g.b.array.subarray(i * 3, i * 3 + 3), i * 3);
        g.z.array[i] = o ? o.z : g.zb.array[i];
        g.o.array[i] = o ? o.o : 0;
        ka.set(o ? o.c : g.k.array.subarray(i * 3, i * 3 + 3), i * 3);
      });
      CP.geometry.setAttribute("ka", new T.BufferAttribute(ka, 3));
      solta9();
      const r = [...a.values()];
      if (!r.length) return;
      const ge = new T.BufferGeometry(),
        A3 = (q, f, z) => {
          const L0 = r,
            m9 = new Float32Array(L0.length * z);
          for (let i = 0; i < L0.length; i++) {
            const v = f(L0[i], i);
            for (let j = 0; j < z; j++) m9[i * z + j] = v[j];
          }
          ge.setAttribute(q, new T.BufferAttribute(m9, z));
        };
      for (const q of ["position", "b"]) A3(q, (o) => o.p, 3);
      for (const q of ["k", "ka"]) A3(q, (o) => o.c, 3);
      for (const q of ["z", "zb"]) A3(q, (o) => [o.z], 1);
      A3("o", (o) => [o.o], 1);
      A3("ob", () => [0], 1);
      A3("t", () => [0], 1);
      A3("i", () => [-9], 1);
      A3("y", () => [3], 1);
      CV9 = new T.Points(ge, matV);
      CV9.frustumCulled = false;
      S.add(CV9);
    };
  let sf9 = -1e3,
    TQ = null;
  /* altura do líquido, em raios, para encher uma fração da área do círculo */
  const nivel9 = (f) => {
      if (f <= 0) return 0;
      if (f >= 1) return 2;
      let a = 0,
        b = 2 * Math.PI;
      for (let i = 0; i < 30; i++) {
        const m = (a + b) / 2;
        (m - Math.sin(m)) / (2 * Math.PI) < f ? (a = m) : (b = m);
      }
      return 1 - Math.cos(a / 2);
    },
    tanque9 = (q, alvoA, alvoB) => {
      const g = 1,
        v = 1;
      if (!TQ) return;
      const k = q && !calmo ? 1 - Math.exp(-q / 420) : 1;
      TQ.a += (alvoA - TQ.a) * k;
      TQ.b += (alvoB - TQ.b) * k;
      return;
      const y = (f) => TQ.R * (1 - nivel9(f));
      g.setAttribute("transform", `translate(0 ${y(TQ.a).toFixed(1)})`);
      v.setAttribute("transform", `translate(0 ${y(TQ.b).toFixed(1)})`);
      $("tqr")?.setAttribute("height", Math.max(0, y(TQ.a) + TQ.R).toFixed(1));
      g.style.opacity = TQ.a > 0.002 ? 1 : 0;
      v.style.opacity = TQ.b > TQ.a + 0.002 ? 1 : 0;
    },
    parte9 = (d) => {
      let i = 0,
        j = SO.length;
      while (i < j) {
        const m = (i + j) >> 1;
        SO[m][0] <= d ? (i = m + 1) : (j = m);
      }
      return i ? SO[i - 1][1] / SO.at(-1)[1] : 0;
    };
  let ds9 = -1,
    FG = null; /* fios do fornecedor escolhido até cada órgão */
  const marca8 = (sl, lig) => {
    const g = $("qd").querySelector(".fg");
    if (!g) return;
    const p = sl && !sl.t && FG && FG.f(sl.q);
    g.innerHTML = p
      ? [...lig]
          .map((u) => {
            const o = FG.o(u);
            if (!o) return "";
            const mx = (p[0] + o[0]) / 2 - FG.x,
              my = (p[1] + o[1]) / 2 - FG.y;
            return `<path d="M${o[0].toFixed(1)} ${o[1].toFixed(1)}Q${(FG.x + mx * 0.7).toFixed(1)} ${(FG.y + my * 0.7).toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)}"/>`;
          })
          .join("") + `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4"/>`
      : "";
  };
  const fl9 = () => B == "flu" || B == "col",
    chapa = () => B == "dep" || B == "ven" || B == "map" || fl9(),
    ease = () => mix * mix * (3 - 2 * mix),
    dist = () => {
      const larg = innerWidth > 900,
        vw = larg ? W - (window._l || 0) - (window._r || 0) : W;
      return (20.5 - (B == "cam" ? mix * 1.5 : 0)) * Math.max(larg ? 1.12 : 1, 1.42 / (vw / H));
    },
    area = () => {
      const c = el.getBoundingClientRect(),
        g = innerWidth > 900;
      if (!g) return { x: 8, y: 10, w: W - 16, h: H - 20 };
      const a = document.querySelector("header").getBoundingClientRect().bottom - c.top + 14,
        f9 = document.querySelector("footer").getBoundingClientRect(),
        b = (f9.height ? f9.top - c.top : c.height - 10) - 12;
      return { x: window._l + 10, y: a, w: W - window._l - window._r - 20, h: b - a };
    },
    mundo = (x, y) => {
      const u = (dist() * 2 * Math.tan((17 * Math.PI) / 180)) / H;
      return [(x - W / 2 - (window._x || 0)) * u, (H / 2 - y) * u, 0];
    },
    segundo = () => {
      if (!G) return;
      nuvem9();
      matC.uniforms.qa.value = matC.uniforms.qe.value = 0;
      const g = G.p.geometry.attributes,
        qd = $("qd");
      if (!chapa()) {
        G.no.forEach((x, i) => {
          g.b.array.set(x.b, i * 3);
          g.zb.array[i] = g.z.array[i] * (x.t == 1 ? 0.62 : 1);
          g.ob.array[i] = x.t == 2 ? 1 : g.o.array[i];
          if (x.t == 2) g.o.array[i] = 0;
          g.y.array[i] = 2;
        });
        qd.innerHTML = "";
      } else if (W && H) {
        const A = area(),
          px = dist() / (1.63 * H);
        G.no.forEach((x, i) => {
          g.b.array.set(x.p, i * 3);
          g.zb.array[i] = g.z.array[i];
          g.ob.array[i] = 0;
          if (x.t == 2) g.o.array[i] = 0;
          g.y.array[i] = 2;
        });
        if (B == "dep") esferas(A, px);
        else if (B == "flu") fluxo(A, px);
        else if (B == "col") colunas(A, px);
        else if (B == "map") pais(A, px);
        else {
          const mb = A.w < 500,
            L = K.filter((k) => k.fim >= HOJE && k.fim <= HOJE + HZ).sort((a, b) => b.v - a.v),
            NB = mb ? 28 : 30,
            NC = mb ? 22 : 22,
            KP = 1.075,
            kb = (NB / 72) * KP,
            kc = (NC / 72) * KP,
            RL = Math.min((A.h - 126) / 1.6, (A.w - 16) / ((KP + kb) * 0.92 + kb + (KP + kc) * 0.92 + kc + 0.1)),
            RV = Math.min((A.h - (mb ? 92 : 104)) / 2.12, A.w / 2 / (mb ? 1.26 : 1.2) - (mb ? 0 : 40)),
            lado9 = !mb && RL > RV * 0.94,
            RO = Math.max(70, lado9 ? RL : RV),
            fb = lado9 ? 113 : mb ? 147 : 141,
            fc = lado9 ? 247 : mb ? 213 : 220,
            cx = lado9
              ? A.x + (A.w - RO * ((KP + kb) * 0.92 + kb + (KP + kc) * 0.92 + kc)) / 2 + RO * ((KP + kc) * 0.92 + kc)
              : A.x + A.w / 2,
            cy = lado9 ? A.y + A.h / 2 + 24 - 0.1 * RO : A.y + (mb ? 66 : 78) + 0.7 * RO,
            r0 = RO * (mb ? 0.42 : 0.4),
            th = 0,
            HB = (o) => (mb ? 5 : 8) + (mb ? 32 : 64) * Math.pow(o.c / (RO - r0), 0.62),
            ab = mix < 0.05 && !calmo,
            G9 = Math.PI / 180,
            pol = (d, q) => [cx + Math.sin(d * G9) * q, cy - Math.cos(d * G9) * q],
            f1 = (v) => v.toFixed(1);
          const cs = Array.from({ length: 72 }, (_, b) => ({ b, v: 0, l: [] }));
          L.forEach((k) => {
            const o = cs[raio(k)];
            o.v += k.v;
            o.l.push(k);
          });
          const mx = Math.max(1, ...cs.map((o) => o.v)),
            comp = (v) => ((RO - r0) * v) / mx;
          cs.forEach((o) => {
            o.c = o.v ? Math.max(2.5, comp(o.v)) : 0;
            [o.x, o.y] = pol(o.b * 5 + 2.5, r0 + o.c);
            o.r = 5;
          });
          const setor = (b, q0, q1, g) => {
            const a = b * 5 + g,
              z = b * 5 + 5 - g,
              p = [pol(a, q0), pol(a, q1), pol(z, q1), pol(z, q0)].map((p) => p.map(f1).join(" "));
            return `M${p[0]}L${p[1]}A${f1(q1)} ${f1(q1)} 0 0 1 ${p[2]}L${p[3]}A${f1(q0)} ${f1(q0)} 0 0 0 ${p[0]}Z`;
          };
          EX = { cx, cy, r0, th };
          const vive9 = (o) => {
              const x = o.x,
                y = o.y;
              for (const i of [0, 1]) Object.defineProperty(o, "xy"[i], { get: () => pj9(x, y, EX?.th || 0)[i] });
              return o;
            },
            pl9 = (d, q, h = 0) => pj9(...pol(d, q), h, G0),
            /* perto de bloco alto, o rótulo sobe junto */ rm9 = (d) => (sob9(d) ? RO + (mb ? 22 : 30) : RO - (mb ? 13 : 19)),
            sob9 = (d) =>
              Math.max(0, ...cs.filter((o) => o.c > (RO - r0) * 0.55 && Math.abs(((o.b * 5 + 2.5 - d + 540) % 360) - 180) < 13).map(HB));
          CT = [];
          const pt = new Map();
          L.forEach((k, j) => {
            const o = cs[raio(k)],
              d = Math.min(o.b * 5 + 4.3, Math.max(o.b * 5 + 0.7, k.fim - HOJE - 0.5)),
              u = (j * 0.61803399) % 1,
              q = Math.sqrt(r0 * r0 + u * ((r0 + o.c) ** 2 - r0 * r0));
            const [x, y] = pol(d, q);
            pt.set(k, { x, y });
            CT.push(vive9({ k, x: o.x, y: o.y, r: 5 }));
          });
          {
            let a = 0;
            SO = [...L].sort((p, q) => p.fim - q.fim).map((k) => [k.fim - HOJE, (a += k.v)]);
          }
          const RT = r0 * 0.66,
            cyT = cy - r0 * 0.07,
            fr9 = (x) => x - Math.floor(x),
            al9 = (i, z) => fr9(Math.sin(i * 12.9898 + z * 78.233) * 43758.5453),
            vz9 = SO.length ? SO.at(-1)[1] : 1,
            go = [];
          {
            let q = 0;
            L.forEach((k) => {
              q += (k.v / vz9) * 1500;
              let m = Math.floor(q);
              q -= m;
              while (m--) go.push({ f: k.f, u: k.u, c: k.c, v: 0, fim: k.fim, go: 1 });
            });
          }
          go.forEach((k, j) => {
            const o = cs[raio(k)],
              q = r0 + (o.c + 3) * al9(j, 1),
              [x, y] = pol(o.b * 5 + 0.8 + 3.4 * al9(j, 2), q);
            pt.set(k, { x, y });
          });
          const L2 = [...L, ...go],
            cai9 = (k, j) => {
              const h = nivel9(parte9(k.fim - HOJE)) * RT * (0.55 + 0.45 * al9(j, 3)),
                m = Math.sqrt(Math.max(0, h * (2 * RT - h)));
              return mundo(cx + (al9(j, 4) * 2 - 1) * m * 0.8, cyT + RT - h);
            };
          const n = L2.length,
            ge = new T.BufferGeometry(),
            A3 = (q, f, z) => {
              const L0 = L2,
                m9 = new Float32Array(L0.length * z);
              for (let i = 0; i < L0.length; i++) {
                const v = f(L0[i], i);
                for (let j = 0; j < z; j++) m9[i * z + j] = v[j];
              }
              ge.setAttribute(q, new T.BufferAttribute(m9, z));
            },
            d9 = (k) => k.fim <= HOJE + jan;
          A3("position", (k) => F[k.f].p, 3);
          A3("b", (k) => mundo(pt.get(k).x, pt.get(k).y), 3);
          const p9 = (k) => ia9 && D.ia[k.k] > 50 && k.fim <= HOJE + 90;
          A3("k", (k) => (ia9 ? (p9(k) ? [0.84, 0.91, 1] : AZ9) : d9(k) ? PAL.at : AZ9), 3);
          A3("z", () => [0.05], 1);
          A3(
            "zb",
            (k) => [(k.go ? 1.7 : p9(k) ? (k.v > 5e6 ? 3.4 : 2.3) : k.v > 5e6 ? 2 : k.v > 1e6 ? 1.5 : 1.1) * (mb ? 1.7 : 3.2) * px],
            1,
          );
          A3("o", () => [0], 1);
          A3("ob", (k) => [k.go ? 0.95 : ia9 ? (p9(k) ? 1 : 0.16) : d9(k) ? 0.85 : 0.6], 1);
          A3("t", () => [0], 1);
          A3("i", () => [-9], 1);
          A3("y", (k) => [(k.fim - HOJE) / HZ], 1);
          A3("cq", (k, j) => [...cai9(k, j).slice(0, 2), 1, -5], 4);
          A3("og", (k) => [0, 0, 0, k.go ? -1 : 1], 4);
          ge.setIndex(L2.map((_, j) => n - 1 - j));
          if (CP) {
            S.remove(CP);
            CP.geometry.dispose();
          }
          CP = new T.Points(ge, matC);
          CP.frustumCulled = false;
          S.add(CP);
          liga9(L2);
          EX = { mb, y: A.y, h: A.h, cx, cy, r0, RO, th, fx: pj9(...pol(359, RO), th, G0) };
          cs.forEach(vive9);
          DIAS = new Map(cs.filter((o) => o.v).map((o) => [o.b, o]));
          const pa = mx > 8e8 ? 5e8 : mx > 3e8 ? 1e8 : 5e7,
            an = [];
          for (let v = pa; v < mx * 0.98; v += pa) an.push(v);
          const ms = MES.map(([a, m], i) => {
            const d0 = Math.max(0, (Date.UTC(a, m, 1) - D0) / DIA - HOJE),
              d1 = Math.min(HZ, (Date.UTC(a, m + 1, 1) - D0) / DIA - HOJE);
            return { i, a, m, d0, d1 };
          }).filter((q) => q.d1 > q.d0);
          const pz9 = PZ.map(([z, a]) => {
            const v = K.reduce((q, k) => q + (k.fim >= HOJE && k.fim <= HOJE + z ? k.v : 0), 0) / tot,
              um = z == 180 && !mb && lado9,
              w = um ? 96 : 58,
              h = um ? 22 : 36,
              rp =
                RO * 1.11 +
                (mb ? (z == 90 ? -RO * 0.16 : z == 180 ? 34 : 10) : z == 180 ? (um ? 20 : 36) : z == 30 ? 22 : z == 90 ? 8 : 12),
              [x, y] = pl9(a, rp),
              e = z == 30 || (z == 90 && !mb) ? x : z == 180 ? x - w / 2 : x - w;
            return {
              z,
              a,
              rp,
              um,
              t: pct(v),
              x: e,
              y: Math.max(A.y + 1, z == 180 || z == 90 ? y - h / 2 : z == 360 ? y - h + 2 : y - h * 0.75),
              w,
              h,
            };
          });
          const cai = [
              [cx - RT - 4, cyT - RT - 4, cx + RT + 4, cyT + RT + 4],
              ...pz9.map((o) => [o.x, o.y, o.x + o.w, o.y + o.h]),
              ...ms
                .filter((q) => q.d1 - q.d0 > 11 && sob9((q.d0 + q.d1) / 2))
                .map((q) => {
                  const [x, y] = pl9((q.d0 + q.d1) / 2, rm9((q.d0 + q.d1) / 2), sob9((q.d0 + q.d1) / 2));
                  return q.m == 0 || q.i == ms.at(-1).i ? [x - 26, y - 10, x + 26, y + 10] : [x - 16, y - 10, x + 16, y + 10];
                }),
              ...[
                [fb, kb],
                [fc, kc],
              ].map(([f, k]) => {
                const d = RO * (KP + k),
                  a = (f * Math.PI) / 180,
                  [x, y] = pj9(cx + Math.sin(a) * d, cy - Math.cos(a) * d, 0, G0),
                  q = RO * k;
                return [x - q, y - q * 0.82, x + q, y + q * 0.82];
              }),
              [-999, -999, 4, 9999],
              [W - 4, -999, W + 999, 9999],
              ...an.map((v) => {
                const y = pl9(180, r0 + comp(v))[1];
                return [cx - 26, y - 9, cx + 26, y + 9];
              }),
            ],
            rot = (
              ia9
                ? L.filter(p9)
                    .sort((a, b) => b.v - a.v)
                    .slice(0, mb ? 2 : 4)
                    .map((k) => [cs[raio(k)], k])
                : [...DIAS.values()]
                    .sort((a, b) => b.v - a.v)
                    .slice(0, mb ? 2 : 7)
                    .filter((o) => o.v > 1.2e8 && o.l[0].v > o.v * 0.5)
                    .map((o) => [o, o.l[0]])
            )
              .map(([o, k]) => {
                const n1 = `${esc(ia9 ? F[k.f].n.split(" ")[0] : F[k.f].n)}, ${esc(U[k.u].n)}`,
                  n2 = `${mi(k.v)}, ${ia9 ? D.ia[k.k] + "% de chance" : dBR(new Date(D0 + k.fim * DIA).toISOString().slice(0, 10)).slice(0, 5)}`,
                  g = o.b * 5 + 2.5,
                  d1 = g < 180 && !(o.b < 2 && o.c > 40),
                  w = mb ? 105 : Math.max(n1.length, n2.length) * 7.6 + 8;
                let dir = d1,
                  q,
                  x,
                  y0,
                  x1,
                  y;
                for (const vira of [0, 1]) {
                  dir = vira ? !d1 : d1;
                  q = vira ? r0 + o.c * 0.55 : r0 + o.c + 9;
                  [x, y0] = pl9(g, q, HB(o));
                  const de = vira ? 14 : o.c > 60 ? 6 : 2,
                    es = vira ? 14 : o.c > 60 ? 24 : 4;
                  x1 = dir ? x + de : x - w - es;
                  const bate = (y) => cai.some((c) => x1 < c[2] && x1 + w > c[0] && y - 19 < c[3] && y + 19 > c[1]);
                  y = (vira ? [34, 44, 54, 66, -34, -46, -58] : o.c > 60 ? [22, 32, 42, 54, 66, 78, 90, 102, 114] : [0, 14, -14, 26, -26])
                    .map((a) => y0 + a)
                    .find((y) => !bate(y));
                  if (y != null) break;
                }
                if (y == null) return "";
                cai.push([x1, y - 19, x1 + w, y + 19]);
                return `<strong data-b="${o.b}" data-g="${g}" data-r="${q}" data-h="${HB(o)}" style="${dir ? `left:${x1}px` : `right:${W - x1 - w}px;text-align:right`};top:${y - 19}px">${n1}<small>${n2}</small></strong>`;
              })
              .join("");
          {
            const vf = new Map();
            let t = 0;
            vc.forEach((k) => {
              vf.set(k.f, (vf.get(k.f) || 0) + k.v);
              t += k.v;
            });
            const o = [...vf].sort((a, b) => b[1] - a[1]),
              p3 = o.slice(0, 3).map(([f, v]) => ({ n: F[f].n, p: v / (t || 1) }));
            p3.push({ n: "outros", p: Math.max(0, 1 - p3.reduce((a, x) => a + x.p, 0)) });
            const q = vc.filter(nao9).length,
              base = vc.filter((k) => k.fim <= HOJE + 90).length;
            const g = (f, k, N) => {
              const d = RO * (KP + k),
                a = (f * Math.PI) / 180;
              return { f, N, R: RO * k, x: cx + Math.sin(a) * d, y: cy - Math.cos(a) * d };
            };
            EX.eng = [
              {
                ...g(fb, kb, NB),
                p: p3,
                b: pct(p3[0].p),
                t: t
                  ? `do que vence é ${ar(p3[0].n)
                      .replace(/^o /, "do ")
                      .replace(/^a /, "da ")
                      .replace(/^(?!d[oa] )/, "de ")}`
                  : "nada vence",
              },
              {
                ...g(fc, kc, NC),
                p: [{ p: q / (base || 1) }, { p: 1 - q / (base || 1) }],
                b: br(q),
                t: jan > 90 ? "podem sair em 90 dias" : "podem não renovar",
              },
            ];
            EX.KP = KP;
          }
          EX.bl = cs.filter((o) => o.v).map((o) => ({ b: o.b, c: o.c, h: HB(o) }));
          EX.an = an.map((v) => r0 + comp(v));
          EX.ms = ms.map((q) => q.d0);
          EX.ang = null;
          EX.go = go.map((k, j) => {
            const o = cs[raio(k)],
              f = parte9(k.fim - HOJE),
              l = nivel9(f) * RT * (0.55 + 0.45 * al9(j, 3)),
              m = Math.sqrt(Math.max(0, l * (2 * RT - l)));
            return {
              d: k.fim - HOJE,
              g: o.b * 5 + 0.8 + 3.4 * al9(j, 2),
              q: r0 + o.c * al9(j, 1),
              h: HB(o) * (0.3 + 0.7 * al9(j, 5)),
              x: cx + (al9(j, 4) * 2 - 1) * m * 0.8,
              y: cyT + RT - l,
            };
          });
          qd.innerHTML =
            '<canvas id="cv9"></canvas>' +
            `<svg class="rl" width="${W}" height="${H}" style="transform-origin:${cx}px ${cy}px"><g class="an9">${an.map((v) => `<circle cx="${cx}" cy="${cy}" r="${f1(r0 + comp(v))}"/>`).join("")}<circle cx="${cx}" cy="${cy}" r="${f1(r0 - 3)}"/>${ms
              .map((q) => {
                const [a, b] = [pol(q.d0, r0 - 3), pol(q.d0, RO + 4)];
                return `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"/>`;
              })
              .join(
                "",
              )}</g><g class="${ab ? "sb" : ""}" style="transform-origin:${cx}px ${cy}px">${cs.map((o) => (o.v ? `<path class="ra${!ia9 && (o.b + 1) * 5 <= jan ? " ja" : ""}" data-b="${o.b}" d="${setor(o.b, r0, r0 + o.c, 0.55)}"/>` : "")).join("")}</g><g class="ia8">${(() => {
              const c = cs.map((o) => o.l.filter(nao9).length),
                m = Math.max(1, ...c);
              return c.map((n, b) => (n ? `<path d="${setor(b, r0 - 6 - (3 + (r0 * 0.13 * n) / m), r0 - 6, 0.7)}"/>` : "")).join("");
            })()}</g>${cs.map((o) => `<path class="hi" data-d="${o.b}" d="${setor(o.b, r0 - 3, Math.max(r0 + o.c + 4, r0 + (RO - r0) * 0.42), 0)}"/>`).join("")}</svg>` +
            an
              .map(
                (v) =>
                  `<em class="an8" data-g="180" data-r="${r0 + comp(v)}" style="left:${cx}px;top:${pl9(180, r0 + comp(v))[1] - 9}px">${v >= 1e9 && v % 1e9 == 0 ? v / 1e9 + " bi" : mi(v).replace("R$\u00a0", "")}</em>`,
              )
              .join("") +
            ms
              .filter((q) => q.d1 - q.d0 > 11)
              .map((q) => {
                const [x, y] = pl9((q.d0 + q.d1) / 2, rm9((q.d0 + q.d1) / 2), sob9((q.d0 + q.d1) / 2));
                return `<div class="mn" role="button" tabindex="0" data-c="${q.i}"${cai.some((c) => !sob9((q.d0 + q.d1) / 2) && x + 15 > c[0] && x - 15 < c[2] && y + 9 > c[1] && y - 9 < c[3]) ? " hidden" : ""} data-g="${(q.d0 + q.d1) / 2}" data-r="${rm9((q.d0 + q.d1) / 2)}" data-h="${sob9((q.d0 + q.d1) / 2)}" aria-label="${MM[q.m]} de ${q.a}" style="left:${x}px;top:${y}px">${MM[q.m].slice(0, 3)}${q.m == 0 || q.i == ms.at(-1).i ? " " + (q.a % 100) : ""}</div>`;
              })
              .join("") +
            `${pz9.map((o) => `<button class="pz${o.um ? " um" : ""}" data-z="${o.z}" data-g="${o.a}" data-r="${o.rp}" aria-pressed="${o.z == jan}" aria-label="Próximos ${o.z} dias: ${o.t} do valor" style="left:${f1(o.x)}px;top:${f1(o.y)}px;width:${o.w}px;height:${o.h}px"><b>${o.t}</b>${o.z} dias</button>`).join("")}<div class="mn hj" data-g="1" data-r="${RO + (mb ? 24 : 34)}" data-h="${sob9(1)}" style="left:${pl9(1, RO + (mb ? 24 : 34))[0]}px;top:${pl9(1, RO + (mb ? 24 : 34), sob9(1))[1]}px">hoje</div>` +
            rot +
            EX.eng
              .map((e, i) => {
                const [x, y] = pj9(e.x, e.y, mb ? 5 : 9, G0);
                return `<div class="eg9" data-e="${i}" style="left:${f1(x)}px;top:${f1(y)}px;width:${f1(e.R * 1.3)}px;font-size:${f1(Math.max(11.5, Math.min(21, e.R * 0.125)))}px"><b>${e.b}</b>${esc(e.t)}</div>`;
              })
              .join("") +
            `<i class="va" id="va" hidden style="left:${cx - RO - 2}px;top:${cy - RO - 2}px;width:${2 * RO + 4}px;height:${2 * RO + 4}px"></i><b class="vt" id="vt" style="left:${cx}px;top:${cyT}px;width:${2 * RT - 6}px;font-size:${Math.round(Math.min(30, r0 * 0.26))}px"></b>`;
          TQ = { R: RT, a: TQ?.a || 0, b: TQ?.b || 0 };
          sf9 = -1e3;
          gira9();
          dito = "";
          meio();
          roteiro();
          if (calmo) repousa9(0);
        }
      }
      ["b", "zb", "ob", "y", "o"].forEach((q) => (g[q].needsUpdate = true));
      marca();
    };
  const idx = (t, q) => (t == 0 ? q : t == 1 ? F.length + q : F.length + U.length + q),
    rotulo = (t, q, c, p, tx) => {
      const e = document.createElement("span");
      e.className = c;
      e.textContent = tx || G.no[idx(t, q)].n;
      el.append(e);
      const l = { e, i: idx(t, q), t, p, w: e.offsetWidth };
      lab.push(l);
      return l;
    };
  const proj = new (T ? T.Vector3 : Object)(),
    pos = (i) => {
      const x = G.no[i],
        e = mix * mix * (3 - 2 * mix);
      return proj.set(...[0, 1, 2].map((z) => x.p[z] + (x.b[z] - x.p[z]) * e)).project(cam);
    };
  const nao9 = (k) => D.ia[k.k] > 50 && k.fim >= HOJE && k.fim <= HOJE + 90,
    PZ = [
      [30, 39],
      [90, 90],
      [180, 186],
      [360, 334],
    ];
  let PS9 = [],
    ROT = [],
    TT = 1,
    dito = "";
  const repousa9 = (q) => {
      const f = parte9(jan);
      tanque9(q, f, f);
    },
    roteiro = () => {
      const L = K.filter((k) => k.fim >= HOJE && k.fim <= HOJE + HZ && k.v >= 1.5e8).sort((a, b) => b.v - a.v),
        vis9 = new Set(),
        pa = [];
      PS9 = [];
      L.forEach((k) => {
        const b = raio(k);
        if (vis9.has(b) || PS9.length > 7) return;
        vis9.add(b);
        PS9.push({ d: k.fim - HOJE, b });
        if (pa.length < 2 && k.v > 5e8) pa.push({ d: k.fim - HOJE, k, t: 950 });
      });
      pa.push({ d: jan, fim: 1, t: 900 });
      pa.sort((a, b) => a.d - b.d || (a.fim || 0) - (b.fim || 0));
      ROT = [];
      let t = 0,
        d = 0;
      const anda = (x) => {
        const u = Math.max(x > d ? 300 : 0, ((x - d) / 360) * 12500);
        ROT.push({ a: t, b: t + u, d0: d, d1: x });
        t += u;
        d = x;
      };
      pa.forEach((p) => {
        anda(p.d);
        ROT.push({ a: t, b: t + p.t, d0: d, d1: d, p });
        t += p.t;
      });
      if (d < 360) anda(360);
      ROT.push({ a: t, b: t + 700, d0: 360, d1: 360 });
      TT = t + 700;
    },
    diz = (h) => {
      if (h !== dito) {
        dito = h;
        const t = $("vt");
        if (t) t.innerHTML = h;
      }
    },
    luz = (b) =>
      $("qd")
        .querySelectorAll(".ra,strong[data-b]")
        .forEach((x) => x.classList.toggle("pa", +x.dataset.b === b)),
    vida = (q) => {
      if (!chapa() && rodando) an2 += q;
      if (!chapa() || alvo != B) {
        matC.uniforms.qa.value = matC.uniforms.qe.value = 0;
        matC.uniforms.sc.value = -1;
        return;
      }
      if (rodando) an2 += q;
      if (fl9()) {
        matC.uniforms.sc.value = -1;
        matC.uniforms.cl.value = B == "col" ? 1 : 0;
        {
          const z = sel ? (sel.t ? -1 : sel.q) : rk == "a" ? ds9 : -1;
          matC.uniforms.qf.value = z;
          matC.uniforms.qa.value = z >= 0 ? 1 : 0;
        }
        matC.uniforms.so.value = sel && sel.t ? sel.q : -1;
        return;
      }
      if (B == "map") {
        matC.uniforms.sc.value = -1;
        torres(q);
        return;
      }
      if (B == "dep") {
        matC.uniforms.sc.value = -1;
        matC.uniforms.cl.value = 1;
        matC.uniforms.so.value = foco && foco.a[0] == "o" ? +foco.a.slice(1) : -1;
        queda(q);
        return;
      }
      const l = $("va");
      if (!l || !EX) return;
      const pt9 = () => {
        if (l.hidden) EX.ang = null;
        gira9();
      };
      const some = () => {
        if (!l.hidden) {
          l.hidden = true;
          luz(-1);
          dito = "";
          meio();
        }
      };
      if (mix < 1 || (calmo && !rodando) || per != null || ia9) {
        matC.uniforms.sc.value = -1;
        sf9 = -1e3;
        some();
        pt9();
        if (mix < 1) tanque9(0, 0, 0);
        else repousa9(q);
        return;
      }
      if (rodando) va += q;
      const T9 = va % (TT + 1300);
      if (T9 > TT) {
        matC.uniforms.sc.value = -1;
        sf9 = -1e3;
        some();
        pt9();
        tanque9(q * 1.6, 0, 0);
        return;
      }
      const g = ROT.find((g) => T9 < g.b) || ROT[ROT.length - 1],
        u = g.b > g.a ? (T9 - g.a) / (g.b - g.a) : 1,
        e = u * 0.8 + u * u * (3 - 2 * u) * 0.2,
        d = g.d0 + (g.d1 - g.d0) * e,
        p = g.p;
      matC.uniforms.sc.value = d / HZ;
      {
        sf9 = p && p.k ? d + 9 * Math.min(1, (T9 - g.a) / 950) : T9 < 200 ? d : Math.max(d, sf9 < 0 || sf9 > d + 12 ? d : sf9);
        const f = parte9(d);
        tanque9(q, Math.min(f, parte9(jan)), f);
      }
      l.hidden = false;
      EX.ang = d;
      const b9 = p && p.k ? raio(p.k) : p ? -1 : (PS9.find((o) => d >= o.d - 2 && d <= o.d + 9)?.b ?? -1);
      if (l.dataset.b != b9) {
        l.dataset.b = b9;
        luz(b9);
      }
      const dd = new Date(D0 + (HOJE + Math.floor(d)) * DIA),
        dm = `${dd.getUTCDate()} ${MM[dd.getUTCMonth()].slice(0, 3)}`;
      if (p && p.k) diz(`<span class="qt">${mi(p.k.v)}</span><small>${esc(F[p.k.f].n)}<br>${esc(U[p.k.u].n)}, ${dm}</small>`);
      else {
        let a = 0,
          i = 0,
          j = SO.length;
        while (i < j) {
          const m = (i + j) >> 1;
          SO[m][0] <= d ? (i = m + 1) : (j = m);
        }
        a = i ? SO[i - 1][1] : 0;
        diz(
          p && p.fim
            ? `<span class="qt">${mi(a)}</span><small>vencem em ${jan} dias<br>${pct(a / tot)} do valor total</small>`
            : `${mi(a)}<small>até ${dm}</small>`,
        );
      }
      gira9();
    };
  const desenha = (t) => {
    if (!W || !G) return;
    {
      const c = matC.uniforms.gc.value;
      if (B == "ven" && EX && EX.r0) {
        const a = mundo(EX.cx, EX.cy),
          u = mundo(EX.cx + 1, EX.cy)[0] - a[0];
        c.set(a[0], a[1], PR9 * u, EX.th * u);
        matC.uniforms.gv.value.set(G3.ca, G3.sa, G3.cz, G3.sz);
      } else c.set(0, 0, 0, 0);
    }
    const larg = innerWidth > 900,
      e = ease(),
      f = chapa() ? (dt9 ? 0 : 1 - e) : 1,
      d = dist() * (1 + (foc[3] - 1) * f),
      yw = Math.atan2(Math.sin(yaw), Math.cos(yaw)) * f,
      pt = pit * f;
    cam.position.set(
      d * Math.sin(yw) * Math.cos(pt) + foc[0] * f,
      d * Math.sin(pt) + foc[1] * f,
      d * Math.cos(yw) * Math.cos(pt) + foc[2] * f,
    );
    cam.lookAt(foc[0] * f, foc[1] * f, foc[2] * f);
    cam.updateMatrixWorld();
    matC.uniforms.m.value = chapa() ? mix : 0;
    if ((!fl9() && B != "dep") || alvo != B) matC.uniforms.so.value = -1;
    matC.uniforms.di.value = 0;
    $("mb").style.opacity = B == "map" ? e : dt9 && an9 == "map" ? Math.max(0, 1 - e * 1.8) : 0;
    matC.uniforms.fv.value = calmo || B == "col" || B == "map" ? 0 : 1;
    matC.uniforms.sf.value = B == "ven" && alvo == B && mix == 1 ? sf9 : -1e3;
    matC.uniforms.tt.value = matP.uniforms.tt.value = an2 / 1000;
    matP.uniforms.ap.value = chapa() ? 1 : 0;
    matP.uniforms.nu.value = B == "dep" ? 1 - e : 1;
    if (CP) CP.visible = chapa() && (dt9 || mix > 0.01);
    G.p.visible = G.l.visible = false;
    matC.uniforms.cm.value = dt9 ? 1 : 0;
    matP.uniforms.m.value = mix;
    matL.uniforms.m.value = B == "cam" ? mix : 0;
    matL.uniforms.tt.value = t / 1000;
    matL.uniforms.br.value = (sel ? 1 : rk == "a" ? 0.95 : 0.42) * f * f * (1 - apg * 0.68);
    if (CN) {
      const v = B == "con" ? 1 : chapa() && !dt9 ? 1 - e : 0;
      CN.visible = v > 0.01 && rk != "a";
      BO.forEach((b) => {
        b.visible = CN.visible && (!sel || (!sel.t && sel.q == b.f9));
        b.scale.setScalar(Math.max(0.001, b.r9 * v));
      });
      const m = matN.uniforms;
      m.tt.value = an2 / 1000;
      m.h.value = matC.uniforms.h.value;
      m.al.value = v * (1 - apg * 0.7);
      m.an.value = calmo ? 0 : 1;
      m.sf.value = sel && !sel.t ? sel.q : -1;
      m.su.value = sel && sel.t ? sel.q : -1;
    }
    if (CV9) {
      for (const q in matC.uniforms) if (q != "gc" && q != "gv") matV.uniforms[q].value = matC.uniforms[q].value;
    }
    $("qd").className = chapa() && alvo == B && mix > 0.8 ? "on" + (sel && fl9() ? " sl9" : "") : "";
    {
      const on = B == "cam" && mix > 0.9 && alvo == B;
      el.querySelectorAll(".col").forEach((c, i) => {
        c.style.opacity = on ? 1 : 0;
        if (on) {
          const v = proj.set([-7.2, 0, 7.2][i], 0, 0).project(cam);
          c.style.left = ((v.x + 1) / 2) * W + "px";
          c.style.top = (innerWidth > 900 ? area().y + 4 : 14) + "px";
        }
      });
    }
    const oc = [];
    const pq = (l) => l.p + (fogo && fogo.t < 4900 && vis == "rede" && !sel && (l.i == fogo.e.f || l.i == F.length + fogo.e.u) ? 20 : 0);
    lab
      .sort((a, b) => pq(b) - pq(a))
      .forEach((l) => {
        const ou = !!fogo && fogo.t < 4900 && (l.i == fogo.e.f || l.i == F.length + fogo.e.u);
        l.e.classList.toggle("ou", ou);
        l.e.style.color = ou ? `var(--n${l.t == 1 ? fogo.e.c : tF[fogo.e.f]})` : "";
        const v = pos(l.i),
          z = (G.p.geometry.attributes[ou && B == "cam" && mix > 0.5 ? "zb" : "z"].array[l.i] * H * 1.6) / d / 2,
          x = ((v.x + 1) / 2) * W,
          mt9 = rk != "a" && !l.t && mo9.has(l.i),
          rm9 = mt9 ? (RM * Math.sqrt(UN * pontos9().N.get(l.i)) * 1.63 * H) / d : 0,
          y =
            ((1 - v.y) / 2) * H -
            (mt9 && rm9 > 30 ? 0 : Math.max(9, z * 0.62 * (ou ? (l.t == 1 ? (B == "cam" ? 2.7 : 2.05) : 1.5) : 1), rm9 + 3) + 6),
          b = [x - l.w / 2 - 4, y - 9, x + l.w / 2 + 4, y + 9],
          ok =
            0 &&
            (l.t < 2 || mix > 0.6) &&
            !(chapa() && (dt9 || mix > 0.12)) &&
            v.z < 1 &&
            !oc.some((c) => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]) &&
            (larg ? b[0] > (window._l || 0) && b[2] < W - (window._r || 0) : b[0] > 0 && b[2] < W);
        l.e.style.fontSize = rm9 > 30 ? "17px" : "";
        l.e.style.visibility = ok ? "visible" : "hidden";
        if (ok) oc.push(b);
        l.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
      });
    R.render(S, cam);
  };
  /* destaque comum aos dois painéis */
  const pl = (n, a) => `${br(n)} ${a}${n == 1 ? "" : "s"}`;
  const porque = (k) => {
    const m = D.mo.k[k.k];
    if (!m) return "";
    const o = m
        .map((v, i) => [D.mo.g[i], v])
        .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
        .slice(0, 3)
        .filter((x) => x[1]),
      r = D.ia[k.k] - D.mo.base - o.reduce((a, x) => a + x[1], 0),
      l = [...o, ...(r ? [["outros", r]] : [])],
      mx = Math.max(...l.map((x) => Math.abs(x[1])), 10);
    return `<div class="mo"><em>a partir da média, ${D.mo.base}%:</em>${l.map(([n, v]) => `<p>${n}</p><i class="${v < 0 ? "ng" : ""}" style="--w:${Math.round((Math.abs(v) / mx) * 100)}%"></i><b>${v > 0 ? "+" : "−"}${Math.abs(v)}</b>`).join("")}</div>`;
  };
  let foco = null,
    pino = null;
  const onde = (k) => CT.find((c) => c.k === k) || { k, x: EX.fx[0], y: EX.fx[1], r: 4, fora: 1 },
    balao = (c) => {
      const t = $("tt"),
        k = c.k;
      if (!k) {
        const o = c.dia;
        t.innerHTML = `<b>${dBR(new Date(D0 + (HOJE + o.b * 5 + (o.b ? 1 : 0)) * DIA).toISOString().slice(0, 10)).slice(0, 5)} a ${dBR(new Date(D0 + (HOJE + o.b * 5 + 5) * DIA).toISOString().slice(0, 10))}: ${mi(o.v)}</b>${pl(o.l.length, "contrato")}${((n) => (n ? `, ${br(n)} ${n == 1 ? "pode" : "podem"} não renovar` : ""))(o.l.filter(nao9).length)}<br>${o.l
          .slice(0, 2)
          .map((k) => `${esc(F[k.f].n.length > 30 ? F[k.f].n.slice(0, 28) + "…" : F[k.f].n)}, ${esc(U[k.u].n)}: ${mi(k.v)}`)
          .join("<br>")}`;
      } else
        t.innerHTML = `<b>${esc(F[k.f].n)}</b>${esc(U[k.u].n)}, ${mi(k.v)}<br>vence em ${dBR(new Date(D0 + k.fim * DIA).toISOString().slice(0, 10))}${D.ia[k.k] != null && k.fim <= HOJE + 90 ? `<br>chance de não renovar: ${D.ia[k.k]}%${porque(k)}` : ""}${c.fora ? "<br>depois destes 360 dias" : ""}`;
      t.hidden = false;
      {
        const w = t.offsetWidth,
          h = t.offsetHeight,
          dr = EX.mb ? c.x < W / 2 : c.x >= EX.cx,
          al = c.y < EX.cy - EX.r0;
        t.style.left = Math.max((window._l || 0) + 4, Math.min(W - (window._r || 0) - w - 8, dr ? c.x + 20 : c.x - 20 - w)) + "px";
        t.style.top = Math.max(EX.y, Math.min(EX.y + EX.h - h, c.y + (al ? 58 : 14))) + "px";
      }
    },
    marca = () => {
      if (B == "ven" && EX?.bl) {
        if (per != null || EX.ang == null) meio();
        if (calmo) gira9();
      }
      $("volta").hidden = !ativo9();
      const a = foco ? foco.a : pino ? "k" + K.indexOf(pino) : sel ? "" : "";
      document.querySelectorAll("#bs li[data-a]").forEach((l) => l.setAttribute("aria-pressed", !!a && l.dataset.a == a));
      {
        const p8 = $("l8"),
          u8 = foco && foco.a[0] == "o" ? +foco.a.slice(1) : -1,
          o8 = u8 >= 0 && QF.find((o) => o.f == dU[u8].f),
          a8 = LU8.get(u8);
        if (p8)
          p8.setAttribute(
            "d",
            o8 && a8
              ? `M${a8.x.toFixed(1)} ${a8.y.toFixed(1)}L${(o8.x + ((a8.x - o8.x) * o8.r) / Math.hypot(a8.x - o8.x, a8.y - o8.y)).toFixed(1)} ${(o8.y + ((a8.y - o8.y) * o8.r) / Math.hypot(a8.x - o8.x, a8.y - o8.y)).toFixed(1)}`
              : "",
          );
        if (vis == "dep" && !QK)
          $("qd")
            .querySelectorAll(".fr")
            .forEach((e) => e.classList.toggle("ap", u8 >= 0 && +e.dataset.fr != dU[u8].f));
      }
      $("qd")
        .querySelectorAll("[data-u]")
        .forEach((b) => b.classList.toggle("fora", !!foco && !foco.u.has(+b.dataset.u)));
      $("qd").querySelector(".pin")?.remove();
      const mb9 = (b) => lugarDia(b * 5 + 3)[0],
        fora9 = (b) => per != null && (per[0] == "b" ? b != +per.slice(1) : mb9(b) != +per.slice(1));
      $("qd")
        .querySelectorAll("strong[data-b],.ra")
        .forEach((b) => b.classList.toggle("fr", fora9(+b.dataset.b)));
      $("qd")
        .querySelectorAll(".mn")
        .forEach((b) => b.classList.toggle("sl", per == "m" + b.dataset.c));
      $("mb")
        .querySelectorAll("[data-u9]")
        .forEach((p) => p.classList.toggle("sl", p.dataset.u9 == uf9));
      if (vis == "mapa") {
        document.querySelectorAll("#bs li[data-a]").forEach((l) => l.setAttribute("aria-pressed", false));
        if (chapa() && B == "map") torres(0);
      }
      if (vis == "dep" && foco) {
        if (foco.a[0] == "o") {
          const u = +foco.a.slice(1),
            d = dU[u],
            i = foco.t.indexOf(". ");
          $("ti").textContent = `${U[u].n}: ${pct(d.p)} do valor está com ${ar(F[d.f].n)}`;
          $("ld").textContent = (est9(d.f) ? "É uma estatal federal. " : "") + (i > 0 ? foco.t.slice(i + 2) : "");
          $("nu").innerHTML = num([
            [mi(vU[u]), "em contratos"],
            [br(nU[u]), nU[u] == 1 ? "contrato" : "contratos"],
            ...(d.p > 0.5 ? [[pct(d.alt), "de alternativa"]] : []),
          ]);
        } else $("ld").textContent = foco.t;
      }
      if (vis == "venc" && pino && B == "ven" && EX) {
        const c = onde(pino),
          z = Math.max(9, c.r + 5);
        $("qd").insertAdjacentHTML(
          "beforeend",
          `<i class="pin" style="left:${c.x - z}px;top:${c.y - z}px;width:${2 * z}px;height:${2 * z}px"></i>`,
        );
        balao(c);
      } else $("tt").hidden = true;
    },
    perto9 = () => {
      if (innerWidth <= 900) el.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "center" });
    },
    focaF = (f) => {
      const a = "f" + f;
      QT = 0;
      if (foco && foco.a == a) foco = null;
      else {
        const l = dU
          .map((d, i) => ({ ...d, i }))
          .filter((d) => d.f == f && d.p > 0.5)
          .sort((x, y) => y.p - x.p);
        foco = {
          a,
          u: new Set(l.map((d) => d.i)),
          t: `${est9(f) ? `${ar(F[f].n).replace(/^./, (x) => x.toUpperCase())} é uma estatal federal. ` : ""}Mais da metade do valor está com ${est9(f) ? "ela" : ar(F[f].n)} em ${l
            .map((d) => U[d.i].n)
            .join(", ")
            .replace(/, ([^,]*)$/, " e $1")}.`,
        };
      }
      texto();
      perto9();
    },
    focaU = (u) => {
      const d = dU[u],
        a = "o" + u;
      foco =
        foco && foco.a == a
          ? null
          : {
              a,
              u: new Set([u]),
              t: `${U[u].n}: ${pct(d.p)} do valor está com ${ar(F[d.f].n)}${est9(d.f) ? ", uma estatal federal" : ""}.${d.f2 >= 0 ? ` O segundo tem ${pct(d.p2)}.` : ""}${d.j ? ` Vencem ${mi(d.j)} com ele em 90 dias.` : ""}`,
            };
      texto();
      perto9();
    },
    crava = (k) => {
      pino = pino === k ? null : k;
      texto();
      perto9();
    };
  function ativo9() {
    return !!(sel || foco || pino || per != null || uf9);
  }
  /* textos */
  const OF = {
      "170010-12026": [785595, 1193461935.0, null, "2027-01-10"],
      "170607-652021": [129799, 892643556.29, "2021-12-27", "2026-12-27"],
      "373083-8262020": [80277, 34464300.53, "2020-12-29", "2026-12-29"],
      "810005-172024": [338685, 13193486.59, "2024-12-30", "2026-12-30"],
      "170008-102023": [240145, 4438671.08, "2023-12-29", "2026-12-28"],
      "170010-12023": [179608, 125327868.33, "2023-01-11", "2027-01-10"],
      "110792-282023": [239633, 42906159.59, "2023-12-29", "2026-12-29"],
      "113214-462023": [240589, 20638833.34, "2023-12-30", "2026-12-30"],
      "130005-332022": [175601, 30039764.85, "2023-01-23", "2027-01-23"],
      "512006-32025": [491895, 17820172.26, "2025-03-21", "2027-03-21"],
      "370003-192022": [168292, 12343551.96, null, "2028-01-09"],
      "250110-1542025": [767967, 25608991.76, "2025-12-29", "2027-12-29"],
    },
    OFD = "2026-12-27";
  let fa9 = 0,
    fs9 = null;
  /* nota de 3 a 15: valor, prazo e dependência valem de 1 a 5 cada */
  const nota9 = (v, l) => l.filter((x) => v >= x).length + 1,
    diaN = (d) => Math.round((Date.parse(d) - D0) / DIA),
    diaT = (n) => dBR(new Date(D0 + n * DIA).toISOString().slice(0, 10)),
    fila9 = () => {
      const vu = new Map();
      K.forEach((k) => {
        if (k.fim >= HOJE) vu.set(k.f + "|" + k.u, (vu.get(k.f + "|" + k.u) || 0) + k.v);
      });
      const l = K.filter((k) => k.fim >= HOJE && k.fim <= HOJE + 90)
          .map((k) => {
            const q = k.k.split("|")[0],
              p = (vu.get(k.f + "|" + k.u) || 0) / (vU[k.u] || 1),
              d = k.fim - HOJE,
              a = [
                nota9(k.v, [1e6, 1e7, 5e7, 2e8]),
                d <= 15 ? 5 : d <= 30 ? 4 : d <= 45 ? 3 : d <= 60 ? 2 : 1,
                nota9(p, [0.1, 0.25, 0.5, 0.75]),
              ];
            return { k, q, p, d, a, s: a[0] + a[1] + a[2], o: OF[q] };
          })
          .sort((a, b) => b.s - a.s || b.k.v - a.k.v),
        fora = [],
        fi = [];
      for (const x of l) {
        if (x.o && diaN(x.o[3]) > x.k.fim) fora.push(x);
        else fi.push(x);
        if (fi.length == 10) break;
      }
      return { fi, fora };
    },
    anos9 = (x) => (x.o?.[2] ? Math.round((diaN(x.o[3]) - diaN(x.o[2])) / 36.525) / 10 : 0),
    prazo9 = (d) => (d <= 0 ? "hoje" : d == 1 ? "amanhã" : d + " dias"),
    porque9 = (x) =>
      x.q == "170010-12026"
        ? "Prorrogado 2 vezes em 2026"
        : anos9(x) >= 5
          ? `Completa ${br(anos9(x))} anos`
          : x.p > 0.5
            ? "O órgão depende dele"
            : x.o && x.o[1] > x.k.v * 1.01
              ? `Subiu para ${mi(x.o[1])}`
              : x.k.v >= 5e7
                ? "Valor alto e prazo curto"
                : x.d <= 15
                  ? "Prazo curto"
                  : "Valor alto",
    prova9 = (x) => {
      const { k, o, q } = x,
        n = q.split("-")[1] || "",
        ano = +n.slice(-4),
        nu = n.slice(0, -4),
        es = est9(k.f),
        l66 = q == "373083-8262020",
        A = anos9(x),
        rs = (v) => "R$" + N + br(v, 2);
      const sit =
          q == "170010-12026"
            ? "Prorrogado até 26/10/2026 e depois até 10/01/2027."
            : o
              ? `Sem renovação registrada até ${dBR(OFD)}.`
              : "Ainda não conferido no registro oficial.",
        lei = l66
          ? "Lei 8.666/1993, art. 57: até 60 meses, mais 12 em caso excepcional. Este completa 72."
          : ano <= 2023
            ? `Conferir a lei do contrato: 14.133, art. 107, ou 8.666, art. 57, que limita a 60 meses${A >= 5 ? `. Este completa ${br(A * 12)}` : ""}.`
            : es
              ? "Lei 14.133, art. 75, IX: estatal pode ser contratada sem licitação, a preço de mercado."
              : "Lei 14.133, art. 107: só prorrogar se seguir vantajoso.",
        fa =
          l66 || A >= 5
            ? "Conferir o limite de prazo e preparar a nova contratação."
            : es
              ? "Pesquisar o preço de mercado e decidir entre prorrogar e contratar de novo."
              : "Comprovar a vantagem para prorrogar ou abrir a licitação.";
      return `<h2>${esc(F[k.f].n)}, ${esc(U[k.u].n)}</h2><p class="gr9">${mi(k.v)}<small>${x.d <= 0 ? "vence hoje" : x.d == 1 ? "vence amanhã" : `vence em ${x.d} dias`}, ${diaT(k.fim)}</small></p><div class="nt9">${["Valor", "Prazo", "Dependência"].map((t, i) => `<div><em>${t}</em><i role="img" aria-label="${x.a[i]} de 5">${[1, 2, 3, 4, 5].map((z) => `<u${z <= x.a[i] ? ' class="ch"' : ""}></u>`).join("")}</i></div>`).join("")}</div><dl><dt>Situação</dt><dd>${sit}</dd><dt>Critério</dt><dd>${lei}</dd><dt>Ação</dt><dd>${fa}</dd></dl><h3>Prova</h3><dl><dt>Contrato</dt><dd>${esc(nu)}/${ano || ""}, unidade ${esc(q.split("-")[0])}</dd>${o ? `<dt>Vigência</dt><dd>${o[2] ? `${dBR(o[2])} a` : "até"} ${dBR(o[3])}</dd><dt>Valor oficial</dt><dd>${rs(o[1])}${Math.abs(o[1] / k.v - 1) > 0.001 ? `<br>no Portal: R$${N}${br(k.v)}` : q == "170010-12026" ? ", igual ao PNCP" : ", igual ao Portal"}</dd><dt>Conferido em</dt><dd>${dBR(OFD)}</dd>` : `<dt>Valor</dt><dd>R$${N}${br(k.v)}, no Portal</dd>`}</dl><p class="lk9"><a href="https://contratos.comprasnet.gov.br/transparencia/contratos${o ? "/" + o[0] : `?numero=${nu.padStart(5, "0")}%2F${ano}`}" target="_blank" rel="noopener">${o ? "Abrir o registro oficial" : "Procurar no registro oficial"}</a>${q == "170010-12026" ? '<a href="https://pncp.gov.br/app/contratos/00394460000141/2026/000006" target="_blank" rel="noopener">Ver no PNCP</a>' : ""}</p>`;
    },
    pintaF = () => {
      const { fi, fora } = fila9(),
        mv = innerWidth <= 900;
      if (!mv && !fi.some((x) => x.q == fs9)) fs9 = fi[0]?.q ?? null;
      const x = fi.find((x) => x.q == fs9),
        ch = [fs9, HOJE, mv, fi.map((x) => x.q)].join();
      if ($("fd").dataset.ch == ch) return;
      $("fd").dataset.ch = ch;
      $("fd").innerHTML =
        `<div class="li9"><div class="ca9" aria-hidden="true"><em></em><em>Contrato e motivo</em><em>Valor</em><em>Prazo</em><em>Dependência</em></div><ol>${fi.map((x, i) => `<li><button data-q="${esc(x.q)}" aria-pressed="${x.q == fs9}"><b class="n9">${i + 1}</b><span class="t9"><b>${esc(F[x.k.f].n)}</b><small>${esc(U[x.k.u].n)}: ${porque9(x).replace(/^./, (c) => c.toLowerCase())}</small></span><b class="v9">${mi(x.k.v)}</b><span class="d9${x.d <= 15 ? " ur" : ""}">${prazo9(x.d)}</span><span class="p9"><i style="--x:${(x.p * 100).toFixed(0)}%"></i>${pct(x.p)}</span></button>${mv && x.q == fs9 ? `<div class="pv9">${prova9(x)}</div>` : ""}</li>`).join("")}</ol>${fora.length ? `<p class="fo9">Fora da fila, já renovados no registro oficial: ${fora.map((x) => `${esc(F[x.k.f].n)}, ${esc(U[x.k.u].n)}, até ${dBR(x.o[3])}`).join("; ")}.</p>` : ""}</div>${!mv && x ? `<aside class="pv9" aria-live="polite">${prova9(x)}</aside>` : ""}`;
    },
    modoF = (q) => {
      fa9 = q;
      document.body.dataset.f = q ? "a" : "f";
      [...$("fa").children].forEach((b, i) => b.setAttribute("aria-pressed", i == q));
      $("ac").hidden = vis != "ach" || !q;
      $("fd").hidden = vis != "ach" || !!q;
      $("fa").hidden = vis != "ach";
    };
  const discreto = () => {
      const o = ordF(gF);
      return o.find((i) => vF[i] / tot < 0.05) ?? o[0];
    },
    fichas = () => {
      const o = dU.filter((d) => d.p),
        m = o.filter((d) => d.p > 0.5),
        t = discreto(),
        v = vc.reduce((a, k) => a + k.v, 0),
        vt = o.length,
        mil = ordF(E1()).slice(0, 2),
        g1 = E1();
      $("ac").innerHTML = [
        [
          `${m.length} de ${vt} órgãos dependem de um só fornecedor`,
          (() => {
            const j = o.reduce((a, d) => a + d.j, 0),
              x = dU.reduce((b, d, i) => (d.j > dU[b].j ? i : b), 0);
            return j > 5e6
              ? `Se ele parar, o serviço para. Em 90 dias há ${mi(j)} em jogo: ${U[x].n} tem ${pct(dU[x].j / j)}. Em ${m.filter((d) => est9(d.f)).length} órgãos, o fornecedor é uma estatal.`
              : "Se ele parar, o serviço para, e a troca leva tempo.";
          })(),
          "Lei 14.133, art. 18, X: analisar os riscos; art. 75, IX: estatal criada para esse fim pode ser contratada sem licitação, a preço de mercado. COSO, princípio 7.",
          "Plano de continuidade e de saída, e pesquisa de preço das estatais.",
          "dep",
          "Ver dependência",
        ],
        [
          `${ar(F[t].n).replace(/^[ao] /, (x) => x.toUpperCase())} está em ${gF[t]} dos ${vt} órgãos, com ${pc1(vF[t] / tot)} do valor`,
          `Uma falha atinge vários órgãos juntos. Contando só contratos acima de R$ 1 milhão, lideram ${mil.map((i) => `${F[i].n} (${g1[i]})`).join(" e ")}.`,
          "Lei 14.133, art. 169: gestão contínua de riscos e linhas de defesa. COSO, princípio 7.",
          "Acompanhar esses fornecedores de forma central.",
          "alc",
          "Ver na rede",
        ],
        [
          `${mi(v)} vencem em ${jan} dias, em ${pl(vc.length, "contrato")}`,
          `Serviço interrompido ou renovação às pressas.`,
          "Lei 14.133, art. 107: só prorrogar se preço e condições seguirem vantajosos. COSO, princípio 12.",
          "Decidir cedo entre prorrogar e licitar, na ordem da fila de decisão.",
          "venc",
          "Ver vencimentos",
        ],
        [
          "Quatro valores errados e um contrato de R$ 1,19 bilhão ausente no Portal",
          "Decisão tomada sobre número errado. Dois dos valores estavam mil vezes maiores.",
          "Lei 14.133, art. 94: contrato publicado no PNCP. DAMA: exatidão e completude. COSO, princípio 13.",
          "Conferir todo mês o valor do contrato com a soma dos itens e com o PNCP.",
          "met",
          "Ver método",
        ],
      ]
        .map(
          ([a, b, c, d, x, y]) =>
            `<article><h2>${esc(a)}</h2><dl><dt>Risco</dt><dd>${esc(b)}</dd><dt>Critério</dt><dd>${esc(c)}</dd><dt>Ação</dt><dd>${esc(d)}</dd></dl><button data-ir="${x}">${y}</button></article>`,
        )
        .join("");
    },
    E1 = () => {
      const e = new Map(),
        g = F.map(() => 0);
      K.forEach((k) => {
        if (k.fim >= HOJE) {
          const q = k.f + "|" + k.u;
          e.set(q, (e.get(q) || 0) + k.v);
        }
      });
      e.forEach((v, q) => {
        if (v > 1e6) g[+q.split("|")[0]]++;
      });
      return g;
    },
    base = () => {
      const q = (s) => ((s = /^[=+@\-]/.test(s) ? "'" + s : s), /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s),
        iso = (d) => new Date(D0 + d * DIA).toISOString().slice(0, 10);
      return (
        "\ufeff" +
        [
          [
            "contrato",
            "orgao",
            "unidade_compradora",
            "cidade",
            "uf",
            "fornecedor",
            "cnpj_raiz",
            "tipo_servico",
            "valor_reais",
            "fim_vigencia",
          ],
          ...K.filter((k) => k.fim >= HOJE)
            .sort((a, b) => b.v - a.v)
            .map((k) => {
              const c = MP.c[cid9(k)];
              return [
                /^IND|^ind-/.test(F[k.f].r) && k.novo ? "IND" : k.k.split("|")[0].replace(/^\d+-(?=IND)/, ""),
                U[k.u].n,
                k.k.split("-")[0],
                c[3] || "",
                c[2],
                F[k.f].n,
                /^ind-/.test(F[k.f].r) ? "IND" : F[k.f].r,
                CA[k.c],
                String(k.v).replace(".", ","),
                iso(k.fim),
              ];
            }),
        ]
          .map((l) => l.map((x) => q(String(x ?? ""))).join(";"))
          .join("\r\n")
      );
    };
  const mista = (li, v) => {
      const t = v.reduce((a, b) => a + b, 0);
      if (!t) return li;
      let a = 0;
      const g = v
        .map((x, c) => {
          if (!x) return "";
          const i = (a / t) * 100;
          a += x;
          return `var(--t${c}) ${i.toFixed(1)}% ${((a / t) * 100).toFixed(1)}%`;
        })
        .filter(Boolean)
        .join(",");
      return li.replace("<li ", '<li class="mx" ').replace('<i style="', `<i style="--g:linear-gradient(90deg,${g});`);
    },
    porTipo = (f) => {
      const v = [0, 0, 0, 0, 0];
      K.forEach((k) => {
        if (k.fim >= HOJE && k.fim >= limite() && f(k)) v[k.c] += k.v;
      });
      return v;
    };
  const barras = (l, m) =>
      l
        .map(
          ([n, v, t, k, a]) =>
            `<li data-a="${a}" role="button" tabindex="0"${k >= 0 ? ` style="--a:var(--t${k});--b:var(--t${k})"` : ""}><span title="${esc(n)}">${esc(n)}</span><b>${t}</b><i style="--x:${((v / m) * 100).toFixed(1)}%"></i></li>`,
        )
        .join(""),
    pct = (p) => (p > 0 && p < 0.01 ? "menos de 1%" : br(p * 100) + "%");
  const ar = (n) =>
    ({ Dataprev: "a Dataprev", Telebras: "a Telebras", Serpro: "o Serpro", Claro: "a Claro", Oracle: "a Oracle", TIM: "a TIM" })[n] || n;
  let ia9 = 0;
  const texto = () => {
      ds9 = rk == "a" ? discreto() : -1;
      const pr = $("pr");
      $("lv").hidden = true;
      [...$("lv").children].forEach(
        (x, i) => (x.textContent = (vis == "dep" ? ["Em jogo", "Fornecedores"] : ["Maiores", "Previsão da IA"])[i]),
      );
      pr.classList.remove("para");
      $("volta").hidden = !sel;
      $("tm").textContent = mes ? quando() : "Avançar o tempo";
      const ini = cU.reduce((a, b) => a + b, 0),
        lar = (l) => l.map((x) => x.replace("<li ", '<li style="--a:var(--at);--b:var(--at)" ')).join("");
      if (!sel && vis == "mapa") {
        const m = porUF(),
          l = Object.values(m),
          df = m.DF,
          x = met == "v" ? "pv" : "pn";
        if (uf9) {
          const o = m[uf9],
            g = {};
          K.forEach((k) => {
            if (k.fim >= HOJE && MP.c[cid9(k)][2] == uf9) g[k.u] = (g[k.u] || 0) + k.v;
          });
          const t = Object.entries(g)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
          $("volta").hidden = false;
          $("ti").textContent = `${nomeUF(uf9)}: ${mi(o.v)} em ${pl(o.n, "contrato")}`;
          legM9();
          $("ld").textContent =
            `${pc1(o.pv).replace(/^m/, "M")} do valor e ${pc1(o.pn)} dos contratos do país. Passe por uma cidade para ver os detalhes.`;
          $("nu").innerHTML = num([
            [br(o.c.size), o.c.size == 1 ? "cidade" : "cidades"],
            [br(o.g.size), o.g.size == 1 ? "unidade" : "unidades"],
            [br(o.f.size), o.f.size == 1 ? "fornecedor" : "fornecedores"],
          ]);
          $("bt").textContent = "Órgãos que mais contratam ali";
          $("bs").innerHTML = t.length ? lar(t.map(([u, v]) => barras([[U[u].n, v, mi(v), -1, "u" + u]], t[0][1]))) : "";
        } else {
          const o = l.filter((o) => o.n).sort((a, b) => b[x] - a[x]);
          $("ti").textContent = `Brasília tem ${pct(df.pv)} do valor, mas só ${pct(df.pn)} dos contratos`;
          legM9();
          $("ld").textContent =
            "Quanto mais alto o relevo, maior a parte da cidade, ora no valor, ora nos contratos. Toque num estado para ver as cidades.";
          $("nu").innerHTML = num([
            [br(o.length - 1), "estados e o DF"],
            [br(o.reduce((a, o) => a + o.c.size, 0)), "cidades"],
            [br(o.reduce((a, o) => a + o.g.size, 0)), "unidades"],
          ]);
          $("bt").textContent = met == "v" ? "Onde está o valor" : "Onde estão os contratos";
          $("bs").innerHTML = o
            .slice(0, 5)
            .map((o) =>
              barras([[nomeUF(o.u), o[x], pc1(o[x]), -1, "s" + o.u]], 1).replace(
                "<li ",
                `<li style="--a:var(--${o.pv > 0.5 ? "at" : "n0"});--b:var(--${o.pv > 0.5 ? "at" : "f0"})" `,
              ),
            )
            .join("");
        }
      } else if (!sel && vis == "venc" && per != null) {
        const l = K.filter((k) => k.fim >= HOJE && k.fim <= HOJE + HZ),
          dia = per[0] == "b",
          nn = +per.slice(1),
          q = l.filter((k) => (dia ? raio(k) == nn : lugarDia(k.fim - HOJE)[0] == nn)).sort((a, b) => b.v - a.v),
          s0 = (l) => l.reduce((a, k) => a + k.v, 0),
          iso = (d) => dBR(new Date(D0 + d * DIA).toISOString().slice(0, 10)),
          fm9 = (Date.UTC(MES[nn % 13][0], MES[nn % 13][1] + 1, 0) - D0) / DIA - HOJE,
          qd9 = dia
            ? `de ${iso(HOJE + nn * 5 + (nn ? 1 : 0)).slice(0, 5)} a ${iso(HOJE + nn * 5 + 5)}`
            : fm9 > HZ
              ? `em ${MM[MES[nn][1]]}, até o dia ${new Date(D0 + (HOJE + HZ) * DIA).getUTCDate()}`
              : `em ${MM[MES[nn][1]]} de ${MES[nn][0]}`;
        $("volta").hidden = false;
        $("tm").textContent = `Próximos ${jan} dias`;
        $("ti").textContent = q.length ? `${mi(s0(q))} ${s0(q) >= 2e6 ? "vencem" : "vence"} ${qd9}` : `Nada vence ${qd9}`;
        $("ld").textContent = q.length ? `${pct(s0(q) / s0(l)).replace(/^m/, "M")} do que vence nos próximos 360 dias.` : "";
        $("nu").innerHTML = !q.length
          ? ""
          : num([
              [br(q.length), q.length == 1 ? "contrato" : "contratos"],
              [br(new Set(q.map((k) => k.f)).size), new Set(q.map((k) => k.f)).size == 1 ? "fornecedor" : "fornecedores"],
              [br(new Set(q.map((k) => k.u)).size), new Set(q.map((k) => k.u)).size == 1 ? "órgão" : "órgãos"],
            ]);
        $("bt").textContent = !q.length ? "" : dia ? "Maiores do período" : "Maiores do mês";
        $("bs").innerHTML = q.length
          ? lar(
              q.slice(0, 5).map((k) => barras([[`${mi(k.v)}, ${F[k.f].n}, ${U[k.u].n}`, k.v, iso(k.fim), -1, "k" + K.indexOf(k)]], q[0].v)),
            )
          : "";
      } else if (!sel && vis == "venc" && ia9) {
        const z = vc.filter((k) => D.ia[k.k] > 50 && k.fim <= HOJE + 90),
          v = z.reduce((a, k) => a + k.v, 0),
          av = vc.filter((k) => D.ia[k.k] != null && k.fim <= HOJE + 90).length;
        $("tm").textContent = `Próximos ${jan} dias`;
        $("ti").textContent = `${pl(z.length, "contrato")} ${z.length == 1 ? "pode" : "podem"} não renovar`;
        $("ld").textContent =
          "O que mais pesa é o tempo de contrato. Toque em um para ver o motivo. No teste, a IA acertou 7 em cada 10, e quase 8 acima de 60% de chance. Nos de mais de R$ 1 milhão, 6. Não vale para as estatais.";
        $("nu").innerHTML = num([
          [mi(v), "nesses contratos"],
          [br(z.filter((k) => D.ia[k.k] > 60).length), "acima de 60%"],
          [br(av), "avaliados"],
        ]);
        $("bt").textContent = "Chance de não renovar";
        $("bs").innerHTML = z.length
          ? z
              .slice(0, 5)
              .map((k) =>
                barras([[`${mi(k.v)}, ${F[k.f].n}, ${U[k.u].n}`, D.ia[k.k], D.ia[k.k] + "%", -1, "k" + K.indexOf(k)]], 100).replace(
                  "<li ",
                  '<li style="--a:var(--f0);--b:var(--f0)" ',
                ),
              )
              .join("")
          : "";
      } else if (!sel && vis == "venc") {
        const v = vc.reduce((a, k) => a + k.v, 0),
          dt = (k) => new Date(D0 + k.fim * DIA).toISOString().slice(0, 10);
        $("tm").textContent = `Próximos ${jan} dias`;
        $("ti").textContent = `${pct(v / tot)} do valor vence em até ${jan} dias`;
        $("ld").textContent =
          `Cada dente são 5 dias, e o anel enche com o que vence. Toque num prazo da borda. Passaram do prazo ${pl(saiu().n, "contrato")} (${mi(saiu().v)}), e a base de ${dBR(D.pos)} não mostra se foram renovados.`;
        $("nu").innerHTML = num([
          [mi(v), "a vencer"],
          [br(vc.length), vc.length == 1 ? "contrato" : "contratos"],
          [br(vc.filter(nao9).length), jan > 90 ? "podem sair em 90 dias" : "podem não renovar"],
        ]);
        $("bt").textContent = "Maiores a vencer";
        const n9 = vc.filter(nao9).slice(0, 2);
        $("bs").innerHTML = vc.length
          ? lar(
              vc
                .slice(0, 3)
                .map((k) =>
                  barras(
                    [
                      [
                        `${mi(k.v)}, ${F[k.f].n}, ${U[k.u].n}`,
                        k.v,
                        innerWidth > 900 && innerWidth < 1600 ? dBR(dt(k)).slice(0, 5) : dBR(dt(k)),
                        -1,
                        "k" + K.indexOf(k),
                      ],
                    ],
                    vc[0].v,
                  ),
                ),
            ) +
            (n9.length
              ? '<li class="h9" role="presentation">Chance de não renovar, pela IA</li>' +
                n9
                  .map((k) =>
                    barras([[`${mi(k.v)}, ${F[k.f].n}, ${U[k.u].n}`, D.ia[k.k], D.ia[k.k] + "%", -1, "k" + K.indexOf(k)]], 100).replace(
                      "<li ",
                      '<li style="--a:var(--f0);--b:var(--f0)" ',
                    ),
                  )
                  .join("")
              : "")
          : "";
      } else if (!sel && vis == "dep") {
        const o = dU.filter((d) => d.p),
          m = o.filter((d) => d.p > 0.5),
          q = {};
        m.forEach((d) => (q[d.f] = (q[d.f] || 0) + 1));
        const l = Object.entries(q).sort((a, b) => b[1] - a[1] || vF[b[0]] - vF[a[0]]);
        $("ti").textContent = `${m.length} de ${o.length} órgãos dependem de um só fornecedor`;
        $("ld").textContent =
          `Em ${m.filter((d) => est9(d.f)).length} deles, é uma estatal federal. Cada esfera é um órgão. O miolo é a parte que está com o maior fornecedor: quanto mais à direita, maior ele é.`;
        const vd = (d) => d.p * vU[dU.indexOf(d)];
        $("nu").innerHTML = num([
          [mi(m.reduce((a, d) => a + vd(d), 0)), "dependem de um só"],
          [mi(m.reduce((a, d) => a + d.j, 0)), "em jogo em 90 dias"],
        ]);
        if (pq9 == 2) {
          const b = m.filter((d) => d.alt < 0.1).sort((x, y) => vd(y) - vd(x));
          $("ti").textContent = `${b.length} de ${m.length} órgãos quase não têm alternativa`;
          $("ld").textContent =
            "O percentual compara os outros fornecedores do mesmo serviço com o principal. Abaixo de 10%, trocar tende a exigir nova contratação.";
          $("nu").innerHTML = num([
            [mi(b.reduce((a, d) => a + vd(d), 0)), "quase sem alternativa"],
            [br(b.filter((d) => est9(d.f)).length), "com estatais"],
          ]);
          $("bt").textContent = "Tamanho da alternativa";
          $("bs").innerHTML = lar(
            b
              .slice(0, 4)
              .map((d) => barras([[`${U[dU.indexOf(d)].n}, ${curto9(F[d.f].n)}`, d.alt, pct(d.alt), -1, "o" + dU.indexOf(d)]], 1)),
          );
        } else if (ia9) {
          const w = {};
          m.forEach((d) => (w[d.f] = (w[d.f] || 0) + vd(d)));
          const z = Object.entries(w).sort((a, b) => b[1] - a[1]);
          $("ti").textContent =
            `Se ${ar(F[z[0][0]].n)} parar, ${pl(q[z[0][0]], "órgão")} ${q[z[0][0]] > 1 ? "ficam" : "fica"} com ${mi(z[0][1])} em contratos parados`;
          $("ld").textContent = "Simulação com os contratos vigentes. Toque em um fornecedor da lista para ver quem seria atingido.";
          $("nu").innerHTML = num([
            [pct(z[0][1] / tot), "do valor da TI federal"],
            [br(z.length), "fornecedores assim"],
          ]);
          $("bt").textContent = "De quem eles dependem";
          $("bs").innerHTML = lar(
            z.slice(0, 5).map(([f, v]) => barras([[`${F[f].n}, ${pl(q[f], "órgão")}`, v, mi(v), -1, "f" + f]], z[0][1])),
          );
        } else {
          const z = m
            .filter((d) => d.j > 0)
            .sort((a, b) => b.j - a.j)
            .slice(0, 5);
          $("bt").textContent = z.length ? "Em jogo nos próximos 90 dias" : "Nada em jogo nos próximos 90 dias";
          $("bs").innerHTML = lar(
            z.map((d) => barras([[`${U[dU.indexOf(d)].n}, ${curto9(F[d.f].n)}`, d.j, mi(d.j), -1, "o" + dU.indexOf(d)]], z[0].j)),
          );
        }
      } else if (!sel && vis == "ach") {
        const h = dU.map((d, i) => ({ ...d, i })).filter((d) => d.p && d.n >= 10),
          w = U.map(() => 0),
          z = U.map(() => 0);
        vc.forEach((k) => {
          w[k.u] += k.v;
          if (k.f == dU[k.u].f) z[k.u] += k.v;
        });
        const q = h
            .filter((d) => d.p > 0.5 && z[d.i] / vU[d.i] > 0.5)
            .sort((a, b) => vU[b.i] - vU[a.i])
            .map((d) => U[d.i].n),
          l = h
            .map((d) => [U[d.i].n, w[d.i] / vU[d.i], d.i])
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
        $("ti").textContent = q.length
          ? `${q.length > 1 ? q.slice(0, -1).join(", ") + " e " + q.at(-1) : q[0]} ${q.length > 1 ? "pedem" : "pede"} atenção primeiro`
          : "O que pede atenção primeiro";
        $("ld").textContent = q.length
          ? `Dependem de um só fornecedor, e a maior parte do que têm com ele vence em ${jan} dias.`
          : "Quatro achados, com o risco, o critério e o que fazer.";
        $("nu").innerHTML = "";
        $("bt").textContent = `Parte do valor que vence em ${jan} dias`;
        $("bs").innerHTML = lar(l.map((x) => barras([[x[0], x[1], pct(x[1]), -1, "u" + x[2]]], 1)));
        fichas();
        pintaF();
        if (!fa9) {
          const x = fila9().fi[0];
          if (x) $("ti").textContent = `${F[x.k.f].n}, ${U[x.k.u].n}: decidir primeiro`;
          $("ld").textContent = "Valor, prazo e dependência dão a ordem da fila. Toque num contrato para ver a prova.";
        }
      } else if (!sel && rk == "a") {
        const o = ordF(gF),
          t = discreto(),
          n1 = gF.filter((n) => n == 1).length,
          nf = gF.filter((n) => n).length,
          vt = U.filter((_, i) => vU[i]).length,
          alto = o.filter((i) => gF[i] >= 20);
        $("ti").textContent =
          `${ar(F[t].n).replace(/^[ao] /, (x) => x.toUpperCase())} está em ${gF[t]} dos ${vt} órgãos, com ${pc1(vF[t] / tot)} do valor`;
        $("ld").textContent =
          `Os fios ligam ${ar(F[t].n)} a cada órgão que atende. Uma falha dela chega a ${gF[t] == vt ? "todos" : "quase todos"}, mesmo com pouco dinheiro envolvido.`.replace(
            "falha dela",
            "falha " + (ar(F[t].n).startsWith("a ") ? "dela" : "dele"),
          );
        $("nu").innerHTML = num([
          [br(alto.length), "em 20 órgãos ou mais"],
          [pct(n1 / nf), "em um só órgão"],
        ]);
        $("bt").textContent = "Órgãos atendidos (parte do valor)";
        $("bs").innerHTML = barras(
          o.slice(0, 5).map((i) => [F[i].n, gF[i], `${gF[i]} (${pc1(vF[i] / tot)})`, tF[i], "f" + i]),
          vt,
        ).replace(
          /<li data-a="f(\d+)"([^>]*?) style="[^"]*"/g,
          (m, f, z) => `<li data-a="f${f}"${z} style="--a:${+f == ds9 ? "#9ee6ff" : "#5f7192"};--b:${+f == ds9 ? "#9ee6ff" : "#5f7192"}"`,
        );
      } else if (!sel) {
        const o = vF.map((v, i) => [F[i].n, v, tF[i], i]).sort((a, b) => b[1] - a[1]),
          t3 = o.slice(0, 3).reduce((a, x) => a + x[1], 0) / tot;
        $("ti").textContent = mes
          ? `Sem renovação, restam ${pct(tot / ini)} do valor no fim de ${quando()}`
          : fm == 1
            ? (() => {
                const t = CA.map((n, c) => [n, K.reduce((a, k) => a + (k.c == c && k.fim >= HOJE && k.fim >= limite() ? k.v : 0), 0)]).sort(
                  (a, b) => b[1] - a[1],
                );
                return `${t[0][0]} é ${pct(t[0][1] / tot)} do valor, e ${t[1][0].toLowerCase()}, ${pct(t[1][1] / tot)}`;
              })()
            : `Três fornecedores concentram ${pct(t3)} do valor da TI federal`;
        $("ld").textContent = mes
          ? "As ligações que apagaram são contratos que terminam até lá."
          : (fm != 1 && o.slice(0, 3).every((x) => EST.has(x[0])) ? "Os três são estatais federais. " : "") +
            (fm == 1
              ? `O dinheiro sai do órgão, passa pelo tipo de serviço e chega ao fornecedor. Cada ponto é ${UN > 1 ? `R$ ${UN} milhões` : "R$ 1 milhão"} em contratos.`
              : !fm
                ? `Cada ponto do monte é ${UN > 1 ? `R$ ${UN} milhões` : "R$ 1 milhão"} em contratos, e as linhas ligam o fornecedor aos órgãos que atende.`
                : fm == 2
                  ? `Cada ponto é ${UN > 1 ? `R$ ${UN} milhões` : "R$ 1 milhão"} em contratos, indo do órgão ao fornecedor. Toque em um órgão ou fornecedor para ver o caminho.`
                  : "Cada ponto é um fornecedor, ligado aos órgãos que atende. Passe o mouse para ver os nomes.");
        $("nu").innerHTML = num([
          [mi(tot), "valor total"],
          [br(nK), "contratos"],
          [br(vF.filter((v) => v).length), "fornecedores"],
        ]);
        $("bt").textContent = "Maiores fornecedores";
        $("bs").innerHTML = o
          .slice(0, 5)
          .map((x) =>
            mista(
              barras([[x[0], x[1], px1(x[1] / tot), x[2], "f" + x[3]]], tot),
              porTipo((k) => k.f == x[3]),
            ),
          )
          .join("");
      } else if (sel.t) {
        const s = {};
        K.forEach((k) => {
          if (k.u == sel.q && k.fim >= limite()) s[k.f] = (s[k.f] || 0) + k.v;
        });
        const o = Object.entries(s).sort((a, b) => b[1] - a[1]),
          v = vU[sel.q];
        $("ti").textContent = v
          ? `${U[sel.q].n}: ${pct(o[0][1] / v)} do valor está com ${ar(F[o[0][0]].n)}`
          : `${U[sel.q].n}: nenhum contrato restante`;
        $("ld").textContent = mes
          ? `Só o que ainda vale no fim de ${quando()}.`
          : (dU[sel.q].f2 >= 0 && vis == "rede" ? `O segundo fornecedor é ${ar(F[dU[sel.q].f2].n)}, com ${pct(dU[sel.q].p2)}. ` : "") ||
            "O HHI mede a concentração, de 0 a 10.000.";
        $("nu").innerHTML = num([
          [mi(v), "em contratos"],
          [br(o.length), o.length == 1 ? "fornecedor" : "fornecedores"],
          ...(v ? [[br(dU[sel.q].h), dU[sel.q].h > 2500 ? "HHI, alto" : dU[sel.q].h >= 1500 ? "HHI, médio" : "HHI, baixo"]] : []),
        ]);
        $("bt").textContent = "Maiores fornecedores";
        $("bs").innerHTML = v
          ? o
              .slice(0, 5)
              .map(([f, x]) =>
                mista(
                  barras([[F[f].n, x, pct(x / v), tF[f], "f" + f]], v),
                  porTipo((k) => k.u == sel.q && k.f == f),
                ),
              )
              .join("")
          : "";
      } else {
        const s = {};
        let n = 0;
        K.forEach((k) => {
          if (k.f == sel.q && k.fim >= limite()) {
            s[k.u] = (s[k.u] || 0) + k.v;
            n++;
          }
        });
        const o = Object.entries(s)
            .map(([u, x]) => [U[u].n, x / vU[u], x, u])
            .sort((a, b) => b[2] - a[2]),
          nm = F[sel.q].n;
        const vf = vF[sel.q],
          Nm = ar(nm).replace(/^[ao] /, (x) => x.toUpperCase());
        $("ti").textContent = !n
          ? `${nm}: nenhum contrato restante`
          : o.length == 1
            ? `${Nm} atende só ${o[0][0]}`
            : `${o[0][0]} responde por ${pct(o[0][2] / vf)} do valor ${/^[ao] /.test(ar(nm)) ? "d" + ar(nm) : "de " + nm}`;
        $("ld").textContent =
          (est9(sel.q) ? "É uma estatal federal. " : "") +
          (fm == 1
            ? "Os pontos acesos mostram de quais órgãos o dinheiro vem e em que serviço entra."
            : "Os fios mostram os órgãos que atende, e os pontos, o dinheiro que vem de cada um.");
        $("nu").innerHTML = num([
          [mi(vf), "em contratos"],
          [br(n), n == 1 ? "contrato" : "contratos"],
          [br(o.length), o.length == 1 ? "órgão" : "órgãos"],
        ]);
        $("bt").textContent = "De onde vem o valor";
        $("bs").innerHTML = o
          .slice(0, 5)
          .map((x) =>
            mista(
              barras([[`${x[0]}, ${mi(x[2])}`, x[2], pct(x[2] / vf), -1, "u" + x[3]]], vf),
              porTipo((k) => k.f == sel.q && k.u == x[3]),
            ),
          )
          .join("");
      }
      if (vis == "venc")
        $("leg").innerHTML = ia9
          ? '<span><i style="--c:#9ee6ff"></i>pode não renovar</span><span><i style="--c:var(--t1);opacity:.5"></i>outros contratos</span>'
          : LG.venc;
      if (vis == "rede")
        $("leg").innerHTML =
          !sel && rk == "a"
            ? `<span><i style="--c:#9ee6ff"></i>${esc(F[discreto()].n)} </span><span><i class="an"></i>órgão que atende</span>`
            : sel && !sel.t && fm
              ? '<span><i class="an"></i>órgão que atende</span>' + LG.rede.replace(/<span>.*?órgão<\/span>/, "")
              : sel && !sel.t
                ? '<span><i style="--c:var(--para)"></i>ligações perdidas se ele parar</span><span><i class="an"></i>órgão</span>'
                : LG.rede +
                  `<span class="tam">${rk != "a" ? `1 ponto: ${UN > 1 ? `R$ ${UN} milhões` : "R$ 1 milhão"}` : `tamanho: ${rk == "a" ? "órgãos atendidos" : "valor"}`}</span>`;
      $("bt").hidden = !$("lv").hidden && !!$("bs").children.length;
      $("pausa").hidden = vis == "ach";
      marca();
      medir();
    },
    num = (l) => l.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("");
  const ordem = (x) => {
    rk = x;
    if (x == "a" && fm != 2) forma(2);
    if (x == "a") apaga();
    [...$("rk").children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.r == x));
  };
  const tudo = () => {
      conta();
      pinta();
      texto();
      marca9();
    },
    escolhe = (s) => {
      sel = s && sel && s.t == sel.t && s.q == sel.q ? null : s;
      apaga();
      tudo();
    },
    apaga = () => {
      $("cap").className = "";
      if (fogo) {
        fogo = null;
        G?.hl.forEach((h) => (h.visible = false));
        if (matL) {
          matL.uniforms.ei.value = -1;
          matP.uniforms.fl.value.set(-1, 0, -1, 0);
        }
      }
    },
    visao = (v) => {
      ia9 = pq9 = 0;
      [...$("pd").children].forEach((x, i) => x.setAttribute("aria-pressed", !i));
      [...$("lv").children].forEach((x, i) => x.setAttribute("aria-pressed", !i));
      if (v != "rede" || vis != "rede" || !sel) ordem("v");
      vis = v;
      sel = null;
      foco = pino = per = uf9 = null;
      document.querySelectorAll("#fila .ab").forEach((b) => b.classList.remove("ab"));
      apaga();
      $("tt").hidden = true;
      va = 0;
      const pp = $("pr");
      pp.classList.remove("entra");
      pp.offsetWidth;
      pp.classList.add("entra");
      alvo = v == "dep" ? "dep" : v == "venc" ? "ven" : v == "mapa" ? "map" : fm == 2 ? "flu" : fm ? "col" : "con";
      mexeu = 0;
      [...$("vi").children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.v == v));
      document.body.dataset.v = v;
      $("op").hidden = v != "rede";
      $("rk").hidden = v != "rede" || fm != 2;
      $("baixa").hidden = v != "ach";
      modoF(0);
      if (v == "ach") jan = +($("tz").value = 90);
      $("mt").hidden = v != "mapa";
      $("pd").hidden = v != "dep";
      if (v == "mapa") {
        metA = !calmo;
        metT = 0;
        metrica("v");
      }
      $("leg").innerHTML = LG[v];
      tudo();
    },
    forma = (m) => {
      fm = m;
      if (m != 2 && rk == "a") ordem("v");
      apaga();
      alvo = m == 2 ? "flu" : m ? "col" : "con";
      mexeu = 0;
      pit = 0.12;
      if (!m) yaw = 0.5;
      $("rk").hidden = vis != "rede" || m != 2;
      if (vis == "rede") tudo();
      [...$("op").children].forEach((x) => x.setAttribute("aria-pressed", +x.dataset.m == m));
    };
  let fm = 2;
  const LG = {
    ach: "<span>Lei 14.133/2021, COSO e DAMA</span>",
    mapa: "",
    rede: $("leg").innerHTML,
    dep: '<span><i style="--c:var(--at)"></i>depende de um só</span><span><i style="--c:var(--f0)"></i>não depende</span><span>miolo: maior fornecedor</span><span>tamanho: valor</span><span id="u8"></span>',
    venc: '<span><i style="--c:var(--at)"></i>vence no período</span><span><i style="--c:var(--vd)"></i>vence depois</span><span><i style="--c:var(--f0)"></i>pode não renovar</span><span>anel cheio: 360 dias</span>',
  };
  /* fila de chegada */
  let urg = [],
    ai = 0,
    fl = [],
    fi = -1,
    tem = 0,
    rodando = !calmo;
  const semCPF = (t) => (t || "").replace(/\d{3}\.\d{3}\.\d{3}-\d{2}|(CPF\D{0,12})\d{11}/gi, (m, a) => (a || "") + "[CPF retirado]"),
    frase = (o) => {
      let t = semCPF(o)
        .replace(/^O OBJETO DO PRESENTE INSTRUMENTO É (A|O) /i, "")
        .trim();
      const c = t.length >= 140;
      if (t === t.toUpperCase())
        t =
          t[0] +
          t
            .slice(1)
            .toLowerCase()
            .replace(/\b(tic|pabx|voip|stfc|smp|utm|ngfw|sfp|saas|gb|ti)\b/g, (m) => (m == "saas" ? "SaaS" : m.toUpperCase()));
      return c ? t.slice(0, 140).replace(/\s+\S*$/, "") + "…" : t.replace(/[.\s]*$/, ".");
    },
    fila = () => {
      const pn = chegou.map((x) => ({ ...x, d: (x.pub || x.ass).slice(0, 10) })).sort((a, b) => ((b.at || b.d) < (a.at || a.d) ? -1 : 1)),
        pt = D.rec.flatMap(([k, d, o]) => {
          const q = porK.get(k);
          return q ? [{ k, f: q.f, u: q.u, c: q.c, v: q.v, d, obj: o }] : [];
        });
      fl = [...pn, ...pt].slice(0, 60);
      const al = pn.filter((x) => x.alt).length,
        no = pn.length - al;
      $("novos").hidden = !pn.length;
      {
        const x9 = [no ? pl(no, "novo") : "", al ? pl(al, "alterado") : ""].filter(Boolean).join(" e ");
        $("novos").textContent = pl(pn.length, "novidade");
        $("novos").title = x9 + " depois de " + dBR(D.pos);
        $("fet").textContent = x9 + " depois de " + dBR(D.pos);
      }
      if (!pn.length) $("fe").hidden = true;
      $("fila").innerHTML = fl
        .slice(0, pn.length)
        .map(
          (x, i) =>
            `<li><button data-i="${i}" title="${esc(semCPF(x.obj))}"><b>${esc(F[x.f].n)}</b><span>${esc(U[x.u].n)}, ${mi(x.v)}</span><small>${x.fonte ? `<em>${x.alt ? "Alterado" : "Novo"} no PNCP</em> em ${dBR(x.alt ? (x.at || x.d).slice(0, 10) : x.d)}` : "Assinado em " + dBR(x.d)}</small><p>${esc(frase(x.obj))}<br>Vence em ${dBR(new Date(D0 + porK.get(x.k).fim * DIA).toISOString().slice(0, 10))}.</p></button></li>`,
        )
        .join("");
    },
    maiores = () => {
      const v = new Set();
      return K.filter((k) => k.fim >= HOJE)
        .sort((a, b) => b.v - a.v)
        .filter((k) => {
          const c = k.f + "|" + k.u;
          return v.size < 12 && !v.has(c) && v.add(c);
        });
    },
    dispara = (i, man, y) => {
      const x = y || fl[i];
      if (!x || !G || (rk == "a" && !man)) return;
      if (!y) fi = i;
      const kk = y || porK.get(x.k),
        e = G.E.get(x.f + "|" + x.c + "|" + x.u);
      if (!e) return;
      document.querySelectorAll("#fila .on").forEach((b) => b.classList.remove("on"));
      if (man != 1) document.querySelectorAll("#fila .ab").forEach((b) => b.classList.remove("ab"));
      const b = $("fila").querySelector(`[data-i="${i}"]`);
      if (b) b.classList.add("on");
      const c = $("fila"),
        li = b?.parentElement;
      if (li && man != 1 && c.scrollHeight > c.clientHeight && innerWidth > 900)
        c.scrollTo({ top: li.offsetTop - c.offsetTop - c.clientHeight * 0.3, behavior: "smooth" });
      if (fogo)
        fogo.l.forEach((l) => {
          l.e.remove();
          const j = lab.indexOf(l);
          if (j >= 0) lab.splice(j, 1);
        });
      lab.forEach((l) => {
        if (l.i == idx(0, x.f) || l.i == idx(1, x.u)) l.p = 9.5;
      });
      $("cap").innerHTML =
        `${x.fonte ? `<em>${x.alt ? "Alterado" : "Novo"} no PNCP</em>` : ""}<b>${esc(F[x.f].n)}, ${esc(U[x.u].n)}</b> ${mi(x.v)}, até ${dBR(new Date(D0 + kk.fim * DIA).toISOString().slice(0, 10))}`;
      $("cap").style.setProperty("--ne", `var(--n${x.c})`);
      $("cap").className = "on";
      fogo = { e, t: 0, l: lab.some((l) => l.i == idx(0, x.f)) ? [] : [rotulo(0, x.f, "n", 10)] };
      if (!lab.some((l) => l.i == idx(1, x.u))) fogo.l.push(rotulo(1, x.u, "n", 9.6));
    };
  /* fontes vivas */
  const PN = "https://pncp.gov.br/api/consulta/v1/contratos/atualizacao",
    norm = (c) => ({
      id: c.numeroControlePNCP,
      num: c.numeroContratoEmpenho,
      ano: c.anoContrato,
      cod: c.unidadeOrgao?.codigoUnidade,
      uf: c.unidadeOrgao?.ufSigla,
      poder: c.orgaoEntidade?.poderId,
      forn: c.nomeRazaoSocialFornecedor,
      doc: c.niFornecedor,
      obj: c.objetoContrato,
      v: c.valorGlobal,
      ass: c.dataAssinatura,
      fim: c.dataVigenciaFim,
      pub: c.dataPublicacaoPncp,
      at: c.dataAtualizacaoGlobal || c.dataAtualizacao,
    }),
    serve = (c) =>
      c.orgaoEntidade?.esferaId == "F" && !/empenho/i.test(c.tipoContrato?.nome || "") && c.tipoPessoa == "PJ" && ehTI(c.objetoContrato),
    hm = (d) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }),
    estado = (c, a, t, x) => {
      $("est").className = c;
      $("esta").textContent = a;
      $("estt").textContent = t;
      $("est").title = x || "";
    };
  const chega = (l, f) => {
    const n0 = chegou.length,
      n = junta(l, f);
    if (n) monta();
    if (n || chegou.length != n0 || l.length) {
      tudo();
      const q = fi;
      fila();
      fi = q;
      if (chegou.length > n0) urg = Array.from({ length: Math.min(5, chegou.length - n0) }, (_, i) => i);
    }
    return n;
  };
  let modo = "",
    ultPag = 0;
  const pagina = async (p) => {
    const h = hojeISO().replace(/-/g, ""),
      r = await fetch(`${PN}?dataInicial=${h}&dataFinal=${h}&pagina=${p}&tamanhoPagina=50`, { signal: AbortSignal.timeout(40000) });
    if (r.status == 204) return { data: [], totalPaginas: 0 };
    if (!r.ok) throw Error(r.status);
    return r.json();
  };
  const vivo = async () => {
    try {
      const a = await pagina(1),
        t = a.totalPaginas || 0,
        de = Math.max(1, ultPag && ultPag <= t ? ultPag : t - 9);
      for (let p = t; p >= de; p--) {
        const r = p == 1 ? a : await pagina(p);
        chega((r.data || []).filter(serve).map(norm), "PNCP");
      }
      ultPag = t;
      modo = "vivo";
      estado(
        "vivo",
        "Ao vivo",
        `PNCP, ${hm(new Date())}`,
        "Contratos novos lidos no PNCP agora; base do Portal da Transparência de " + dBR(D.pos),
      );
      setTimeout(vivo, 60000);
    } catch (e) {
      if (modo == "vivo") {
        estado("hora", "PNCP em espera", "volta em 5 min", "O PNCP não respondeu; nova tentativa em 5 minutos");
        setTimeout(vivo, 300000);
      }
    }
  };
  const hora = async () => {
    try {
      const r = await fetch("dados/ao_vivo.json", { cache: "no-store" });
      if (!r.ok) throw 0;
      const j = await r.json();
      chega(j.contratos, "PNCP");
      if (modo != "vivo") {
        modo = "hora";
        const d = new Date(j.lido_em);
        estado(
          "hora",
          "Atualizado",
          `${d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit" })}, ${hm(d)}`,
          "Última coleta no PNCP; base do Portal da Transparência de " + dBR(D.pos),
        );
      }
      setTimeout(hora, 6e5);
    } catch {}
  };
  /* início */
  const medir = () => {
    const h9 = $("bs").querySelector(".h9");
    if (h9) {
      h9.style.display = "";
      const n = h9.nextElementSibling;
      if (!n || !n.offsetHeight || (innerWidth > 900 && n.getBoundingClientRect().bottom > $("pr").getBoundingClientRect().bottom))
        h9.style.display = "none";
    }
    const a = $("pr").getBoundingClientRect(),
      c = el.getBoundingClientRect(),
      ab = !$("fe").hidden,
      g = innerWidth > 900;
    window._l = g ? a.right - c.left + 8 : 0;
    window._r = !g ? 0 : ab ? c.right - $("fe").getBoundingClientRect().left + 8 : Math.max(8, a.left - c.left);
    window._x = (window._l - window._r) / 2;
    $("cap").style.left = W / 2 + window._x + "px";
    $("cap").style.bottom = (g ? Math.max(8, c.bottom - document.querySelector("footer").getBoundingClientRect().top + 10) : 8) + "px";
    if (cam && W && H) cam.setViewOffset(W, H, -window._x, 0, W, H);
  };
  junta(D.novo, "PNCP");
  conta();
  fila();
  estado("", "Base do Portal", dBR(D.pos), "Portal da Transparência, posição de " + dBR(D.pos));
  if (T)
    try {
      R = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {}
  if (R) {
    {
      const g = R.getContext();
      if (P3 && "drawingBufferColorSpace" in g) g.drawingBufferColorSpace = "display-p3";
    }
    R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    el.append(R.domElement);
    S = new T.Scene();
    cam = new T.PerspectiveCamera(34, 1, 0.1, 100);
    const u = (vs, fs, un) =>
      new T.ShaderMaterial({
        vertexShader: vs,
        fragmentShader: fs,
        uniforms: un,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
      });
    matL = u(vsL, fsL, {
      m: { value: 0 },
      tt: { value: 0 },
      ei: { value: -1 },
      ep: { value: 0 },
      nl: { value: new T.Vector3(1, 1, 1) },
      lv: { value: calmo ? 0 : 1 },
      pv: { value: 1 },
      br: { value: 1 },
    });
    const cp = () => ({
      m: { value: 0 },
      h: { value: 1 },
      at: { value: new T.Vector3(...PAL.at) },
      ap: { value: 0 },
      di: { value: 0 },
      nu: { value: 1 },
      ...Object.fromEntries(["fa", "na", "fb", "nb"].map((q) => [q, { value: new T.Vector3(1, 1, 1) }])),
      tt: { value: 0 },
      sc: { value: -1 },
      fv: { value: 0 },
      rv: { value: 1 },
      fl: { value: new T.Vector4(-1, 0, -1, 0) },
    });
    const RS = { value: new T.Vector2(1, 1) };
    matH = Array.from({ length: 12 }, (_, q) => {
      const z = q < 6 ? 1.1 : 3,
        a = (q * Math.PI) / 3 + (q < 6 ? 0 : 0.5);
      return u(
        `attribute vec3 b;attribute float s;uniform float m;uniform vec2 of,rs;varying float t;void main(){float e=m*m*(3.-2.*m);t=s;gl_Position=projectionMatrix*modelViewMatrix*vec4(mix(position,b,e),1.);gl_Position.xy+=of/rs*2.*gl_Position.w;}`,
        `uniform float ep,al;uniform vec3 nl;varying float t;void main(){float u=t-ep,q=min(1.,smoothstep(.16,.0,abs(u))*1.2+step(u,0.)*.85)*al;gl_FragColor=vec4(nl*q,q*.25);}`,
        {
          m: matL.uniforms.m,
          ep: matL.uniforms.ep,
          nl: matL.uniforms.nl,
          rs: RS,
          of: { value: new T.Vector2(Math.cos(a) * z, Math.sin(a) * z) },
          al: { value: q < 6 ? 0.3 : 0.1 },
        },
      );
    });
    window._rs = RS;
    matP = u(vsP, fsP, cp());
    matC = u(vsP, fsP, cp());
    matV = u(vsP, fsP, cp());
    [matP, matC, matV].forEach((m) => {
      m.uniforms.cm = { value: 0 };
      m.uniforms.fx = { value: 0 };
      m.uniforms.so = { value: -1 };
      m.uniforms.cl = { value: 0 };
      m.uniforms.sf = { value: -1e3 };
      m.uniforms.gv = { value: new T.Vector4(1, 0, 1, 0) };
      m.uniforms.gc = { value: new T.Vector4(0, 0, 0, 0) };
      m.uniforms.qf = { value: -1 };
      m.uniforms.qe = { value: 0 };
      m.uniforms.qa = { value: 0 };
    });
    monta();
    new ResizeObserver(() => {
      W = el.clientWidth;
      H = el.clientHeight;
      if (!W || !H) return;
      R.setSize(W, H);
      cam.aspect = W / H;
      _rs.value.set(W, H);
      cam.updateProjectionMatrix();
      matP.uniforms.h.value = matC.uniforms.h.value = H * 1.63 * R.getPixelRatio();
      medir();
      if (chapa()) segundo();
      desenha(performance.now());
    }).observe(el);
    const acha = (x, y, r) => {
      let m = r,
        a = null;
      G.no.forEach((n, i) => {
        if (n.t == 2 || !(G.p.geometry.attributes.o.array[i] > 0.1)) return;
        const v = pos(i),
          d =
            Math.hypot(((v.x + 1) / 2) * W - x, ((1 - v.y) / 2) * H - y) -
            (n.t ? 5 : 0) -
            Math.min(16, G.p.geometry.attributes.z.array[i] * 12);
        if (d < m) {
          m = d;
          a = n;
        }
      });
      return a;
    };
    const abreCol = (c) => {
      para();
      $("pr").classList.remove("entra");
      pino = null;
      per = per === c ? null : c;
      texto();
      if (innerWidth <= 900 && per != null) $("ti").scrollIntoView({ behavior: calmo ? "auto" : "smooth" });
    };
    $("qd").addEventListener("keydown", (e) => {
      const u8 = e.target.closest("g[data-u]");
      if (u8 && (e.key == "Enter" || e.key == " ")) {
        e.preventDefault();
        para();
        focaU(+u8.dataset.u);
        if (calmo) desenha(0);
        return;
      }
      const c = e.target.closest("[data-c]");
      if (c && (e.key == "Enter" || e.key == " ")) {
        e.preventDefault();
        abreCol("m" + c.dataset.c);
      }
    });
    let on = 0,
      ax,
      ay,
      an = 0,
      dica = null;
    const perto = (e) => {
        const b = e.target.closest?.("[data-d]"),
          o = b && DIAS.get(+b.dataset.d);
        return o ? { dia: o, x: o.x, y: o.y, r: o.r } : null;
      },
      dizer = (e) => {
        const c = perto(e),
          t = $("tt");
        el.style.cursor = c ? "pointer" : "";
        if (c) balao(c);
        else if (pino) balao(onde(pino));
        else t.hidden = true;
      };
    el.addEventListener("pointerleave", (e) => {
      if (e.pointerType == "mouse") {
        if (pino && B == "ven") balao(onde(pino));
        else $("tt").hidden = true;
      }
    });
    addEventListener("pointerup", () => {
      const m = ar9?.m;
      ar9 = null;
      if (m) {
        window._gm = true;
        setTimeout(() => (window._gm = false), 0);
      }
    });
    addEventListener(
      "click",
      (e) => {
        if (window._gm) {
          window._gm = false;
          e.stopPropagation();
          e.preventDefault();
        }
      },
      true,
    );
    $("qd").addEventListener("click", (e) => {
      const pz = e.target.closest("[data-z]");
      if (pz && pz.classList.contains("pz")) {
        const z = +pz.dataset.z,
          f = document.activeElement == pz;
        $("tz").value = z;
        $("tz").oninput({ target: $("tz") });
        if (f) $("qd").querySelector(`.pz[data-z="${z}"]`)?.focus();
        return;
      }
      const z9 = e.target.closest("[data-fu],[data-ff]");
      if (z9) {
        para();
        $("tt").hidden = true;
        escolhe(z9.dataset.fu ? { t: 1, q: +z9.dataset.fu } : { t: 0, q: +z9.dataset.ff });
        if (calmo) desenha(0);
        return;
      }
      const c9 = e.target.closest(".ci9");
      if (B == "map" && (c9 || e.target.closest(".uh")) && diz8(e)) return;
      const e9 = e.target.closest("[data-uf]");
      if (e9) {
        $("tt").hidden = true;
        abreUF(e9.dataset.uf);
        return;
      }
      const cd = e.target.closest("[data-d]"),
        co = e.target.closest("[data-c]");
      if (cd) {
        abreCol("b" + cd.dataset.d);
        return;
      }
      if (co) {
        abreCol("m" + co.dataset.c);
        return;
      }
      const df = e.target.closest("[data-df]");
      if (df) {
        para();
        $("tt").hidden = true;
        $("pr").classList.remove("entra");
        focaF(+df.dataset.df);
        if (calmo) desenha(0);
        return;
      }
      const b = e.target.closest("[data-u]");
      if (b) {
        para();
        $("tt").hidden = true;
        $("pr").classList.remove("entra");
        focaU(+b.dataset.u);
        if (calmo) desenha(0);
      }
    });
    el.addEventListener("pointerdown", (e) => {
      if ((B == "map" || B == "ven") && mix == 1 && e.button == 0 && e.pointerType == "mouse")
        ar9 = B == "map" ? { x: e.clientX, y: e.clientY, g: gi9, i: in9, m: 0 } : { x: e.clientX, y: e.clientY, g: gg9, i: gt9, m: 0 };
      if (chapa()) {
        return;
      }
      on = 1;
      an = 0;
      ax = e.clientX;
      ay = e.clientY;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointercancel", () => (on = 0));
    el.addEventListener("pointermove", (e) => {
      if (chapa()) {
        if (ar9 && B == "ven") {
          const a = e.clientX - ar9.x,
            b = e.clientY - ar9.y;
          if (Math.abs(a) + Math.abs(b) > 5) ar9.m = 1;
          if (ar9.m) {
            gg9 = Math.max(-0.6, Math.min(0.6, ar9.g - a * 0.004));
            gt9 = Math.max(-0.3, Math.min(0.22, ar9.i - b * 0.003));
            $("tt").hidden = true;
            if (calmo) gira9();
            return;
          }
        }
        if (ar9 && B == "map") {
          const a = e.clientX - ar9.x,
            b = e.clientY - ar9.y;
          if (Math.abs(a) + Math.abs(b) > 5) ar9.m = 1;
          if (ar9.m) {
            gi9 = Math.max(-0.9, Math.min(0.9, ar9.g - a * 0.004));
            in9 = Math.max(-0.5, Math.min(0.24, ar9.i + b * 0.003));
            M9.gira = true;
            $("tt").hidden = true;
            if (calmo || !rodando) {
              M9.suja = true;
              torres(0);
              desenha(0);
            }
            return;
          }
        }
        if (B == "map" && mix > 0.9 && e.pointerType == "mouse") diz8(e);
        if (B == "ven" && mix > 0.9 && !on) dizer(e);
        if (fl9()) {
          const h = e.pointerType == "mouse" && e.target.closest?.("[data-fu],[data-ff]"),
            t = $("tt");
          t.hidden = !h;
          if (h) {
            const z = el.getBoundingClientRect(),
              u = h.dataset.fu,
              i = +(u ?? h.dataset.ff);
            t.innerHTML =
              u != null
                ? `<b>${esc(U[i].n)}: ${mi(vU[i])}</b>${pc1(vU[i] / tot)} do valor<br>${pct(dU[i].p)} com ${esc(F[dU[i].f].n)}`
                : `<b>${esc(F[i].n)}: ${mi(vF[i])}</b>${pc1(vF[i] / tot)} do valor<br>${pl(gF[i], "órgão")}`;
            t.style.left = Math.max(8, Math.min(W - t.offsetWidth - 20, e.clientX - z.left + 16)) + "px";
            t.style.top = Math.max(8, Math.min(H - t.offsetHeight - 10, e.clientY - z.top + 14)) + "px";
          }
        }
        if (B == "dep") {
          const h = e.pointerType == "mouse" && B == "dep" && e.target.closest?.("[data-u]"),
            t = $("tt");
          t.hidden = !h;
          if (h) {
            const i = +h.dataset.u,
              d = dU[i],
              z = el.getBoundingClientRect();
            t.innerHTML = `<b>${esc(U[i].n)}: ${mi(vU[i])}</b>${pct(d.p)} com ${esc(F[d.f].n)}${d.f2 >= 0 ? `<br>${pct(d.p2)} com ${esc(F[d.f2].n)}, o segundo` : ""}<br>${d.q ? pct(d.q).replace(/^m/, "M") : "Nada"} vence em 90 dias${d.p > 0.5 ? `<br>Alternativa no mesmo serviço: ${pct(d.alt)}` : ""}`;
            t.style.left = Math.max(8, Math.min(W - t.offsetWidth - 20, e.clientX - z.left + 16)) + "px";
            t.style.top = Math.max(8, Math.min(H - t.offsetHeight - 10, e.clientY - z.top + 14)) + "px";
          }
        }
        if (B == "map") {
          const h = e.pointerType == "mouse" && e.target.closest?.("[data-uf]"),
            t = $("tt"),
            o = h && TR.find((o) => o.u == h.dataset.uf);
          t.hidden = !h;
          if (h) {
            const z = el.getBoundingClientRect();
            t.innerHTML = `<b>${esc(MP.e[h.dataset.uf][0])}</b>${o ? `${mi(o.v)}, ${pc1(o.pv)} do valor<br>${pl(o.n, "contrato")}, ${pc1(o.pn)} do total` : "Nenhum contrato"}`;
            t.style.left = Math.min(W - t.offsetWidth - 20, e.clientX - z.left + 16) + "px";
            t.style.top = Math.max(70, e.clientY - z.top - t.offsetHeight - 10) + "px";
          }
        }
        return;
      }
      if (on) {
        const dx = e.clientX - ax,
          dy = e.clientY - ay;
        an += Math.abs(dx) + Math.abs(dy);
        ax = e.clientX;
        ay = e.clientY;
        yaw -= dx * 0.006;
        pit = Math.max(-0.9, Math.min(1.2, pit + dy * 0.005));
        mexeu = performance.now();
        if (calmo) desenha(0);
        return;
      }
      if (e.pointerType != "mouse") return;
      const b = el.getBoundingClientRect(),
        n = acha(e.clientX - b.left, e.clientY - b.top, 7);
      el.style.cursor = n ? "pointer" : "";
      const i = n ? idx(n.t, n.q) : -1;
      if (dica && dica.i != i) {
        dica.e.remove();
        const j = lab.indexOf(dica);
        if (j >= 0) lab.splice(j, 1);
        dica = null;
      }
      if (n && !dica)
        dica = rotulo(
          n.t,
          n.q,
          "dic",
          30,
          n.t ? `${n.n}, ${mi(vU[n.q])}` : `${n.n}, ${mi(vF[n.q])}, ${gF[n.q] == 1 ? "1 órgão" : gF[n.q] + " órgãos"}`,
        );
      if (calmo) desenha(0);
    });
    el.addEventListener("pointerup", (e) => {
      if (!on) return;
      on = 0;
      if (an > 7) return;
      const b = el.getBoundingClientRect(),
        n = acha(e.clientX - b.left, e.clientY - b.top, e.pointerType == "mouse" ? 8 : 18);
      if (n) escolhe({ t: n.t, q: n.q });
      else if (sel) escolhe(null);
      dica = null;
      if (calmo) desenha(0);
    });
    const giro = (e) => {
        const cm = B == "cam",
          O = cm ? U[e.u].b : U[e.u].p,
          Q = cm ? F[e.f].b : F[e.f].p,
          n = (a) => Math.atan2(Math.sin(a), Math.cos(a));
        let dy;
        if (cm) dy = n(0.14 - yaw);
        else {
          const a = Math.atan2(O[0], O[2]),
            c = [n(a - 0.95 - yaw), n(a + 0.95 - yaw)];
          dy = Math.abs(c[0]) < Math.abs(c[1]) ? c[0] : c[1];
        }
        const dp = (cm ? 0.12 : Math.max(0.06, Math.min(0.5, 0.28 - O[1] * 0.035))) - pit;
        return {
          y0: yaw,
          dy,
          p0: pit,
          dp,
          T: 1500 + Math.abs(dy) * 550,
          alvo: [0, 1, 2].map((z) => (O[z] * 0.62 + Q[z] * 0.38) * (cm ? 0.22 : 0.3)).concat(cm ? 0.93 : 0.9),
        };
      },
      segue = (t, q) => {
        const li = fogo && vis == "rede" && !sel && !calmo && alvo == B && (B == "con" || mix == 1);
        if (li && !fogo.g) fogo.g = giro(fogo.e);
        if (li && fogo.g && !on && t - mexeu > 3500) {
          const g = fogo.g,
            x = Math.min(1, fogo.t / g.T),
            e = x * x * x * (x * (x * 6 - 15) + 10);
          if (x < 1) {
            yaw = g.y0 + g.dy * e;
            pit = g.p0 + g.dp * e;
          } else yaw += B == "cam" ? 0 : q * 0.00003;
        } else if (li && fogo.g) fogo.g.T = 0;
        const z = li && fogo.t < 4700 && t - mexeu > 3500 ? fogo.g.alvo : [0, 0, 0, 1],
          k = 1 - Math.exp(-q / 650);
        apg += ((fogo && fogo.t < 4700 && vis == "rede" && !sel ? 1 : 0) - apg) * (1 - Math.exp(-q / 420));
        matP.uniforms.di.value = apg * 0.62;
        el.classList.toggle("foco", apg > 0.5);
        for (let i = 0; i < 4; i++) foc[i] += (z[i] - foc[i]) * k;
        return li && t - mexeu > 3500;
      };
    let u0 = 0,
      fxr = 0,
      pu9 = 0;
    const quadro = (t) => {
      requestAnimationFrame(quadro);
      if (
        document.hidden ||
        t - u0 < (alvo != B || dt9 || mix < 1 ? 12 : 30) ||
        (calmo && !rodando && alvo == B && mix == (B == "con" ? 0 : 1))
      )
        return;
      const q = Math.min(pu9 ? 20 : 80, t - u0);
      u0 = t;
      pu9 = 0;
      {
        const li = (fl9() || B == "dep") && alvo == B && mix == 1 && !calmo;
        fxr = Math.max(0, Math.min(1, fxr + (li ? q / 1100 : -q / 260)));
        matC.uniforms.fx.value = fxr * fxr * (3 - 2 * fxr);
      }
      if (!segue(t, q) && !calmo && !on && t - mexeu > 3500)
        yaw =
          B == "cam" && mix > 0.5
            ? yaw + (0.62 - yaw) * 0.02
            : chapa() && mix > 0.5
              ? yaw
              : yaw + (0.5 + 0.3 * Math.sin(an2 / 6500) - yaw) * Math.min(1, q / 900);
      if (alvo == B) es9 = 0;
      if (alvo != B && !calmo && chapa() && ["map", "dep", "ven", "flu", "col"].includes(alvo) && (mix == 1 || dt9)) {
        es9 += q;
        if (es9 > 300) {
          es9 = 0;
          de9 = agora9();
          an9 = B;
          dt9 = true;
          mix = 0;
          B = alvo;
          segundo();
          pu9 = 1;
        }
      } else if (alvo != B && dt9) {
        mix = Math.min(1, mix + q / 500);
        if (mix == 1) volta9();
      } else if (alvo != B) {
        mix = calmo ? 0 : mix - q / 550;
        if (mix <= 0) {
          mix = 0;
          B = alvo;
          segundo();
        }
      } else if (B != "con" && mix < 1) {
        mix = calmo ? 1 : Math.min(1, mix + q / 1400);
        if (mix == 1) volta9();
      }
      if (rodando && vis == "rede" && !fm && !sel && urg.length) {
        tem -= q;
        if (tem <= 0) {
          const nv = urg.shift();
          if (nv != null && fl[nv]) dispara(nv);
          else {
            const m = maiores();
            dispara(-1, 0, m[ai++ % m.length]);
          }
          tem = 6200;
        }
      }
      vida(q);
      if (fogo) {
        fogo.t += q;
        if (fogo.t > 5000 && $("cap").className) {
          $("cap").className = "";
        }
        const p = fogo.t / 1500,
          f = matP.uniforms.fl.value;
        const ac = p < 3.25,
          e9 = fogo.e,
          v9 = (z, q, k) => matP.uniforms[z].value.set(...PAL[q][k]);
        matL.uniforms.ei.value = ac ? e9.i : -1;
        matL.uniforms.nl.value.set(...PAL.neon[e9.c].map((v, i) => v * 0.58 + PAL.fundo[e9.c][i] * 0.42));
        const nf9 = Math.min(1, 2.2 / Math.sqrt(e9.n / SEG / 2));
        v9("fa", "fundo", tF[e9.f]);
        v9("na", "neon", tF[e9.f]);
        v9("fb", "fundo", e9.c);
        v9("nb", "neon", e9.c);
        G.hl.forEach((h) => {
          h.visible = ac;
          h.material.uniforms.al.value = (h === G.hl[0] || G.hl.indexOf(h) < 6 ? 0.13 : 0.05) * nf9;
          h.geometry.setDrawRange(e9.a, e9.n);
        });
        matL.uniforms.ep.value = Math.min(p, 1.9) * 1.0;
        {
          const s9 = Math.max(0, Math.min(1, (3.3 - p) / 0.35));
          f.set(fogo.e.f, Math.max(0.4, 0.75 - p * 0.5) * s9, F.length + fogo.e.u, p < 0.9 ? 0 : Math.max(0.4, 1 - (p - 0.9) * 0.8) * s9);
        }
      }
      desenha(t);
    };
    requestAnimationFrame(quadro);
  } else {
    document.body.classList.add("s3");
    el.insertAdjacentHTML(
      "beforeend",
      '<p class="av3">O desenho em 3D não abriu neste navegador. Os números ao lado e a aba Achados continuam funcionando.</p>',
    );
  }
  visao("rede");
  desenha(0);
  {
    const f = Object.keys(MP.e),
      g = () => {
        const u = f.shift();
        if (!u) {
          const a = UN,
            b = cx9;
          for (const n of [1, 2])
            if (n != a) {
              UN = n;
              pontos9();
            }
          UN = a;
          cx9 = b;
          return;
        }
        if (!EN9.m[u]) {
          const v = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
            e = document.createElementNS("http://www.w3.org/2000/svg", "path");
          v.setAttribute("style", "position:absolute;width:0;height:0;visibility:hidden");
          e.setAttribute("d", MP.e[u][1]);
          v.append(e);
          document.body.append(v);
          const b = e.getBBox(),
            o = { p: new Path2D(MP.e[u][1]), b, l: [], i: 0, ok: 0 };
          v.remove();
          const n = u == "DF" ? 6800 : 900;
          while (o.l.length < n && o.i < 4e4) {
            const x = o.b.x + o.b.width * ((o.i * 0.7548776662 + 0.5) % 1),
              y = o.b.y + o.b.height * ((o.i * 0.569840291 + 0.5) % 1);
            o.i++;
            if (EN9.g.isPointInPath(o.p, x, y)) o.l.push([x, y]);
          }
          EN9.m[u] = o;
        }
        (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(g);
      };
    setTimeout(g, 1500);
  }
  document.fonts?.ready.then(() => {
    pinta();
    medir();
  });
  $("fila").onclick = (e) => {
    const b = e.target.closest("[data-i]");
    if (!b) return;
    para();
    $("pr").classList.remove("entra");
    const i = +b.dataset.i,
      ja = b.classList.contains("ab"),
      q = porK.get(fl[i].k);
    if (vis == "ach") visao("rede");
    if (vis == "rede") {
      document.querySelectorAll("#fila .on").forEach((x) => x.classList.remove("on"));
      if ((ordem("v"), ja)) {
        sel = null;
        escolhe(null);
      } else {
        b.classList.add("on");
        sel = null;
        escolhe({ t: 1, q: q.u });
      }
    } else {
      document.querySelectorAll("#fila .on").forEach((x) => x.classList.remove("on"));
      if (!ja) b.classList.add("on");
      if (vis == "mapa") {
        uf9 = null;
        if (ja) texto();
        else abreUF(MP.c[cid9(q)][2]);
      } else if (vis == "dep") {
        if (ja) {
          foco = null;
          texto();
        } else {
          foco = null;
          focaU(q.u);
        }
      } else if (ja) {
        pino = null;
        texto();
      } else {
        pino = null;
        crava(q);
      }
    }
    document.querySelectorAll("#fila .ab").forEach((x) => x.classList.remove("ab"));
    if (!ja) {
      b.classList.add("ab");
      const c = $("fila"),
        z = b.getBoundingClientRect(),
        w = c.getBoundingClientRect();
      if (innerWidth > 900 && (z.bottom > w.bottom || z.top < w.top))
        c.scrollBy({ top: z.bottom > w.bottom ? z.bottom - w.bottom + 6 : z.top - w.top - 6, behavior: calmo ? "auto" : "smooth" });
    }
    if (calmo) desenha(0);
  };
  const lado = (l) => {
    para();
    $("pr").classList.remove("entra");
    document.querySelectorAll("#fila .on,#fila .ab").forEach((x) => x.classList.remove("on", "ab"));
    const a = l.dataset.a,
      q = +a.slice(1);
    if (a[0] == "s") {
      abreUF(a.slice(1));
      return;
    }
    if (vis == "mapa" || vis == "ach") {
      visao("rede");
      escolhe({ t: 1, q });
      return;
    }
    if (a[0] == "k") crava(K[q]);
    else if (vis == "dep") (a[0] == "o" ? focaU : focaF)(q);
    else {
      escolhe({ t: a[0] == "u" ? 1 : 0, q });
      $("volta").focus({ preventScroll: true });
    }
    if (calmo) desenha(0);
  };
  $("bs").onclick = (e) => {
    const l = e.target.closest("[data-a]");
    if (l) lado(l);
  };
  $("bs").onkeydown = (e) => {
    const l = e.target.closest("[data-a]");
    if (l && (e.key == "Enter" || e.key == " ")) {
      e.preventDefault();
      lado(l);
    }
  };
  const lista = (v) => {
    $("fe").hidden = !v;
    $("novos").setAttribute("aria-expanded", v);
    if (!v) document.querySelectorAll("#fila .ab").forEach((x) => x.classList.remove("ab"));
    medir();
    if (R && chapa()) segundo();
    if (calmo) desenha(0);
  };
  $("novos").onclick = () => {
    para();
    lista($("fe").hidden);
  };
  $("fecha").onclick = () => {
    lista(false);
    $("novos").focus();
  };
  $("pausa").onclick = () => {
    rodando = !rodando;
    $("pausa").textContent = rodando ? "Pausar" : "Continuar";
    $("palco").classList.toggle("pz9", !rodando);
  };
  if (calmo) $("pausa").textContent = "Continuar";
  $("lv").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    para();
    pr0();
    ia9 = +b.dataset.l;
    pino = foco = null;
    [...$("lv").children].forEach((x) => x.setAttribute("aria-pressed", x == b));
    if (vis == "venc") segundo();
    texto();
    if (calmo) desenha(0);
  };
  const pr0 = () => $("pr").classList.remove("entra");
  const pergunta = (q) => {
    pq9 = q;
    ia9 = q == 1 ? 1 : 0;
    foco = null;
    QT = 0;
    [...$("pd").children].forEach((x) => x.setAttribute("aria-pressed", +x.dataset.q == q));
    $("leg").innerHTML =
      q == 2
        ? '<span><i style="--c:var(--at)"></i>menos de 10% do principal</span><span><i style="--c:var(--t1)"></i>10% ou mais</span>'
        : q == 1
          ? "<span>o miolo cai e fica o que sobra</span>"
          : LG.dep;
    $("tt").hidden = true;
    if (B == "dep" && alvo == "dep") segundo();
    texto();
    if (calmo) desenha(0);
  };
  $("pd").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
      para();
      pr0();
      pergunta(+b.dataset.q && +b.dataset.q == pq9 && !foco ? 0 : +b.dataset.q);
    }
  };
  $("mt").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
      para();
      metA = false;
      $("pr").classList.remove("entra");
      metrica(b.dataset.t);
      texto();
      if (calmo) {
        torres(0);
        desenha(0);
      }
    }
  };
  $("rk").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    para();
    $("pr").classList.remove("entra");
    ordem(b.dataset.r == "a" && rk == "a" && !sel ? "v" : b.dataset.r);
    sel = null;
    apaga();
    tudo();
    if (calmo) desenha(0);
  };
  $("fa").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    para();
    modoF([...$("fa").children].indexOf(b));
    texto();
  };
  $("fd").onclick = (e) => {
    const b = e.target.closest("[data-q]");
    if (!b) return;
    para();
    const q = b.dataset.q,
      mv = innerWidth <= 900;
    fs9 = mv && fs9 == q ? null : q;
    pintaF();
    $("fd")
      .querySelector(`[data-q="${CSS.escape(q)}"]`)
      ?.focus({ preventScroll: !mv });
  };
  addEventListener("resize", () => {
    if (vis == "ach") pintaF();
  });
  $("ac").onclick = (e) => {
    const b = e.target.closest("[data-ir]");
    if (!b) return;
    para();
    const x = b.dataset.ir;
    if (x == "met") {
      $("dg").showModal();
      return;
    }
    visao(x == "alc" ? "rede" : x);
    if (x == "alc") {
      ordem("a");
      tudo();
    }
    if (calmo) desenha(0);
  };
  $("baixa").onclick = async () => {
    para();
    const nome = "contratos_ti_vigentes.csv",
      data = base(),
      b = $("baixa"),
      t = "Baixar a base (CSV)",
      diz = (x) => {
        b.textContent = x;
        setTimeout(() => (b.textContent = t), 3500);
      };
    try {
      if (window.claude?.use) {
        const d = await window.claude.use("downloads");
        if (!d) throw 0;
        await d.save({ filename: nome, data });
        diz("Base enviada");
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([data], { type: "text/csv;charset=utf-8" }));
        a.download = nome;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        diz("Base baixada");
      }
    } catch {
      diz("Não foi possível baixar");
    }
  };
  $("op").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    para();
    forma(+b.dataset.m);
  };
  /* apresentação */ const prazo = (z) => () => {
      jan = +($("tz").value = z);
      per = null;
      va = 0;
      tudo();
    },
    daFila = (i) => () => {
      const x = fila9().fi[i];
      if (x) {
        fs9 = x.q;
        pintaF();
      }
    },
    /* pergunta, segundos, o que abre e, se houver, passos dentro da cena */
    cenas = [
      ["Quem concentra o dinheiro?", 9, () => visao("rede")],
      [
        "Em que serviço ele entra?",
        11,
        () => {
          visao("rede");
          forma(1);
        },
      ],
      [
        "Quem está em todo lugar?",
        9,
        () => {
          visao("rede");
          ordem("a");
          tudo();
          tem = 12000;
        },
      ],
      ["Onde ele está?", 14, () => visao("mapa")],
      ["Quem depende de um só?", 9, () => visao("dep")],
      [
        "E se um deles parar?",
        20.4,
        () => {
          visao("dep");
          pergunta(1);
        },
      ],
      [
        "Há alternativa?",
        9,
        () => {
          visao("dep");
          pergunta(2);
        },
      ],
      [
        "Quando isso vira problema?",
        26,
        () => visao("venc"),
        [
          [14, prazo(180)],
          [20, prazo(360)],
        ],
      ],
      [
        "O que decidir primeiro?",
        16,
        () => visao("ach"),
        [
          [4, daFila(1)],
          [8, daFila(2)],
          [12, daFila(3)],
        ],
      ],
      [
        "O que foi encontrado?",
        14,
        () => {
          visao("ach");
          modoF(1);
          texto();
        },
      ],
    ];
  let ce = -1,
    rl = [];
  const para = () => {
      if (ce < 0) return;
      ce = -1;
      rl.forEach(clearTimeout);
      rl = [];
      $("ap").textContent = "Apresentar";
      $("pg").className = "";
      $("pq").hidden = true;
      medir();
    },
    passo = () => {
      ce++;
      if (ce >= cenas.length) {
        para();
        return;
      }
      cenas[ce][2]();
      $("pq").textContent = cenas[ce][0];
      $("pq").hidden = false;
      $("ap").textContent = `Parar (${ce + 1} de ${cenas.length})`;
      const p = $("pg");
      p.className = "";
      p.offsetWidth;
      const te = cenas[ce][1] * 1000;
      p.style.animationDuration = te + "ms";
      p.className = "on";
      if (calmo) desenha(0);
      rl = [
        setTimeout(passo, te),
        ...(cenas[ce][3] || []).map(([q, f]) =>
          setTimeout(() => {
            f();
            if (calmo) desenha(0);
          }, q * 1000),
        ),
      ];
    };
  $("ap").onclick = () => {
    if (ce >= 0) {
      para();
      return;
    }
    lista(false);
    jan = 90;
    $("tz").value = 90;
    forma(2);
    if (innerWidth <= 900) $("ti").scrollIntoView({ behavior: "smooth" });
    passo();
  };
  $("vi").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
      para();
      visao(b.dataset.v);
      if (calmo) desenha(0);
    }
  };
  addEventListener("keydown", (e) => {
    if (e.key == "Escape" && !$("dg").open) {
      para();
      if (!normal() && !$("fe").hidden) lista(false);
    }
  });
  el.addEventListener("pointerdown", para);
  $("tz").oninput = (e) => {
    para();
    jan = +e.target.value;
    per = null;
    va = 0;
    tudo();
    if (calmo) desenha(0);
  };
  const limpa9 = () => {
      $("pr").classList.remove("entra");
      per = pino = uf9 = foco = null;
      QT = 0;
      $("tt").hidden = true;
      document.querySelectorAll("#fila .ab,#fila .on").forEach((b) => b.classList.remove("ab", "on"));
      escolhe(null);
      if (calmo) desenha(0);
    } /* devolve true quando havia algo aceso */,
    normal = () => {
      if (ativo9()) {
        limpa9();
        return true;
      }
      if (vis == "rede" && rk == "a") {
        $("pr").classList.remove("entra");
        ordem("v");
        tudo();
        if (calmo) desenha(0);
        return true;
      }
      if (vis == "dep" && pq9) {
        pr0();
        pergunta(0);
        return true;
      }
      return false;
    };
  $("volta").onclick = () => {
    para();
    limpa9();
  };
  el.addEventListener("click", (e) => {
    if (!e.target.closest("[data-u],[data-df],[data-fu],[data-ff],[data-uf],[data-d],[data-c],[data-b],button,a") && vis != "ach") normal();
  });
  $("busca").onchange = (e) => {
    para();
    const s = limpa(e.target.value);
    if (!s) return;
    let q = U.findIndex((u) => limpa(u.n) == s),
      t = 1;
    if (q < 0) {
      t = 0;
      q = F.findIndex((f) => limpa(f.n) == s);
      if (q < 0) q = F.findIndex((f) => limpa(f.n).includes(s));
    }
    if (q >= 0) {
      if (vis == "ach") visao("rede");
      sel = null;
      escolhe({ t, q });
      e.target.value = "";
    } else {
      e.target.value = "";
      e.target.placeholder = "Nenhum nome encontrado";
    }
  };
  $("dl").innerHTML = [
    `<b>Fontes</b> Portal da Transparência (posição de ${dBR(D.pos)}), PNCP para os contratos novos e Compras.gov.br para a cidade de quem compra.`,
    "<b>O que entra</b> Contratos de TI vigentes do Poder Executivo federal. Os 170 maiores foram lidos um a um, e os demais, separados pela descrição dos itens.",
    "<b>NLP nos contratos novos</b> Um modelo de texto (TF-IDF com SVM linear, do scikit-learn) lê o objeto e decide se é TI. Foi treinado com 134 mil contratos e testado em 66 mil de 2025 e 2026: de cada 100 que ele marca, 92 são de TI, e ele encontra 90 de cada 100.",
    "<b>Valor</b> Total do contrato na vigência atual, e não o gasto por ano. Valores fora do padrão foram conferidos com os itens, o valor inicial ou o Diário Oficial.",
    "<b>Dependência</b> Parte do valor de cada órgão que está com o maior fornecedor dele. Acima de 50%, o órgão depende de um só.",
    "<b>Fila de decisão</b> Só o que vence em 90 dias. Valor (1, 10, 50 e 200 milhões), prazo (60, 45, 30 e 15 dias) e dependência (10%, 25%, 50% e 75% do órgão) valem de 1 a 5 cada. A soma dá a ordem, e o valor desempata. Os dez primeiros de 27/12/2026 e os dois já renovados foram conferidos um a um no Contratos.gov.br. O que entrar depois aparece como não conferido. Os dois renovados saem só da fila: nas outras abas, os números seguem a base de 11/11/2026.",
    "<b>Em jogo</b> O que vence em 90 dias com esse mesmo fornecedor.",
    "<b>Alternativa</b> O que os outros fornecedores do mesmo serviço já têm no órgão, comparado ao que o principal tem em cada serviço. É um sinal de continuidade, não prova que eles poderiam assumir.",
    "<b>Desenho</b> No mapa, a altura do pico é a parte da cidade, e os pontos escuros são só o chão. No relógio, o comprimento do bloco é o valor; a altura só dá volume. Na dependência, a faixa acima de 50% ganha mais espaço, e a altura na tela só evita que as esferas se cubram.",
    "<b>HHI</b> Mede a concentração, de 0 a 10.000. Acima de 2.500 é alta, pela referência do Cade.",
    "<b>Estatais</b> Serpro e Dataprev são empresas públicas, e a Telebras é uma sociedade de economia mista. O principal risco delas é de continuidade.",
    "<b>Previsão da IA</b> Modelo Extra Trees (scikit-learn), treinado com 14 mil prazos anteriores e testado em 2024, 2025 e 2026 como no uso real, só com o que já estaria registrado na época. De cada 100 contratos apontados, 71 não foram renovados, contra 30 na média. Acima de 60% de chance, são 77. Ele encontra só um em cada cinco dos que acabam e não vale para as estatais. Feita em 26/12/2026.",
    "<b>Auditoria da IA</b> O SHAP mostra o motivo de cada previsão, e o Evidently compara os dados de hoje com os do treino: 10 de 19 variáveis já mudaram e o acerto foi de 75% em 2024 e 70% em 2026. O modelo pede novo treino a cada seis meses.",
    "<b>Privacidade</b> Pessoas com CNPJ individual aparecem como código (IND001), sem nome nem CNPJ.",
    "<b>Critérios</b> Lei 14.133/2021, COSO e DAMA.",
  ]
    .map((x) => `<li>${x}</li>`)
    .join("");
  $("met").onclick = () => {
    $("dg").showModal();
    $("dg").scrollTop = 0;
  };
  $("fx").onclick = () => $("dg").close();
  $("tela").onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
  if (!document.fullscreenEnabled) $("tela").hidden = true;
  if (location.protocol.startsWith("http")) hora().then(vivo);
  window._rede = {
    notaTI,
    ehTI,
    junta: chega,
    F,
    U,
    K,
    serve,
    norm,
    get chegou() {
      return chegou;
    },
    get sel() {
      return sel;
    },
    escolhe,
  };
}
