// Micro ô nhập Luyện câu: tiếng Trung nghe bằng máy nghe chạy ngay trên máy (assets/nghe-trung*.js), AI máy chủ là dự phòng. Tiếng Việt giữ nguyên.
// Chạy từ thư mục gốc repo, sau da-tim.mjs, trước linh-vat.mjs: node patches/nghe-trung.mjs. Chạy lại nhiều lần không sao.
import fs from 'fs'
const F = 'assets/index-Ctw_Wxtz.js'
const TRUNG = `  /*pc-nghe-trung*/
  // tiếng Trung: máy nghe chạy trên máy người học, chữ ra dần; giọng không gửi đi. Hỏng thì chuyển sang AI máy chủ
  const mod=()=>window.__pcNgheTrung?Promise.resolve(window.__pcNgheTrung):import(\`./nghe-trung.js\`).then(m=>window.__pcNgheTrung=m),
    taiMay=async()=>{
      const m=await mod().catch(()=>null);
      if(!m)return setMsg({err:\`Chưa tải được bộ nghe. Kiểm tra mạng rồi thử lại.\`});
      setMsg({load:m.phanTram()});
      try{await m.mo(x=>gone.current||setMsg(q=>q?.load!=null?{load:x}:q));gone.current||setMsg(q=>q?.load!=null?{load:\`xong\`}:q)}
      catch{gone.current||setMsg(q=>q?.load!=null?{load:\`hong\`}:q)}},
    trung=async()=>{
      cp();setMsg(null);setLang(\`zh\`);wav.current=null;
      const m=window.__pcNgheTrung||await mod().catch(()=>null);
      if(!m||!window.Worker||!window.WebAssembly)return auto(void 0,\`zh\`);
      if(!m.san()&&!m.daTai())return m.phanTram()>0&&m.dangTai()?taiMay():setMsg({load:\`hoi\`});
      const c=new xp;let phien=null,timer=0,cho=0,hong=!1,xongRoi=!1,voiced=0;
      const me={__pc:{stop:()=>end(),abort:()=>{don();c.cleanup();if(dev.current===me)dev.current=null}}},
        mine=()=>dev.current===me&&!gone.current,
        don=()=>{clearInterval(timer);clearTimeout(cho);phien?.huy();phien=null},
        end=im=>{
          if(!mine()||xongRoi)return;xongRoi=!0;clearInterval(timer);
          if(im){me.__pc.abort();setSt(\`idle\`);return setMsg({err:\`Không nghe thấy tiếng nói. Chạm micro rồi nói lại.\`})}
          setSt(\`busy\`);phien?.het();
          c.stop().then(({blob})=>Cc(blob)).then(x=>{wav.current=x}).catch(()=>{});
          cho=setTimeout(loi,8e3)},
        loi=()=>{if(!mine())return;me.__pc.abort();setSt(\`idle\`);setMsg({err:\`Bộ nghe trên máy bị lỗi. Bạn nói lại, hoặc để AI máy chủ nghe.\`,lang:\`zh\`})},
        xong=t=>{
          if(!mine())return;clearTimeout(cho);phien=null;dev.current=null;setSt(\`idle\`);
          t?use(t,\`zh\`,!0):setMsg({err:\`Chưa nghe ra câu này. Bạn nói lại gần micro hơn nhé.\`,lang:\`zh\`})};
      dev.current=me;setSt(\`open\`);S9();p_();
      const may=m.mo().catch(()=>{hong=!0});
      try{await c.start()}catch(e){c.cleanup();if(mine()){dev.current=null;setMsg({err:bp(e)});setSt(\`idle\`)}return}
      await may;
      if(!mine())return c.cleanup();
      if(hong){me.__pc.abort();return auto(\`Bộ nghe trên máy chưa chạy được, app dùng AI máy chủ. Bạn nói câu đó nhé.\`,\`zh\`)}
      let chu=\`\`,lucChu=0;
      phien=await m.bat(c.source,{chu:t=>{if(!mine())return;chu=t;lucChu=performance.now();const py=y9&&u_?r1(__pcSo(C9(t))):\`\`;py&&onDraft(py)},xong,loi});
      if(!mine())return phien?.huy(),c.cleanup();
      setSt(\`rec\`);
      let noise=.01,t0=performance.now(),lastV=t0,prev=t0;
      timer=setInterval(()=>{
        if(!mine())return clearInterval(timer);
        const now=performance.now(),l=c.level()/6,dt=now-prev;prev=now;
        if(l>0)noise=l<noise?l:noise+(l-noise)*.003;
        if(l>Math.max(.0025,noise*3))voiced+=dt,lastV=now;
        if(dot.current)dot.current.style.transform=\`scale(\`+(1+Math.min(1,l*20))+\`)\`;
        // hết câu: ngừng nói 0,65 giây; phòng ồn thì 1,3 giây không ra thêm chữ nào
        if(now-t0>15e3||voiced>=200&&now-lastV>650&&now-lucChu>350||chu&&now-lucChu>1300)end();
        else if(!chu&&voiced<200&&now-t0>7e3)end(!0)
      },50)},
    noi=l=>l===\`zh\`?trung():live(l),
    nhoAI=l=>l===\`zh\`&&wav.current?consent()&&(setLang(l),send(l)):auto(\`AI đang nghe. Bạn nói lại câu đó nhé.\`,l);
`
const EDITS = [
  ['  const pick=l=>{setMenu(!1);live(l)};\n', TRUNG + '  const pick=l=>{setMenu(!1);noi(l)};\n'],
  ['if(st===`idle`){setMsg(null);S9();p_();return setMenu(!menu)}', 'if(st===`idle`){setMsg(null);S9();p_();mod().then(m=>{m.daTai()&&m.mo().catch(()=>{})}).catch(()=>{});return setMenu(!menu)}'],
  ['btn(`Nói lại`,()=>live(msg.lang)),btn(`Để AI nghe`,()=>auto(`AI đang nghe. Bạn nói lại câu đó nhé.`,msg.lang))', 'btn(`Nói lại`,()=>noi(msg.lang)),btn(`Để AI nghe`,()=>nhoAI(msg.lang))'],
  ['body:wav.current,signal:AbortSignal.timeout(15e3)})', 'body:wav.current,signal:AbortSignal.timeout(25e3)})'],
  [
    '      msg.err&&N.jsx(`div`,{children:msg.err}),\n',
    '      msg.err&&N.jsx(`div`,{children:msg.err}),\n' +
      '      msg.load!=null&&N.jsxs(`div`,{className:`space-y-2`,role:`status`,children:[' +
      'N.jsx(`div`,{children:msg.load===`hoi`?`Lần đầu nói tiếng Trung: tải bộ nghe khoảng 43 MB, chỉ một lần, nên dùng Wi-Fi. Sau đó app nghe ngay trên máy, không gửi giọng của bạn đi đâu.`:msg.load===`xong`?`Đã tải xong. Bạn nói được rồi.`:msg.load===`hong`?`Chưa tải được bộ nghe. Kiểm tra mạng rồi thử lại.`:`Đang tải bộ nghe tiếng Trung… `+msg.load+`%`}),' +
      'typeof msg.load==`number`&&N.jsx(`div`,{className:`h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800`,children:N.jsx(`div`,{className:`h-full bg-brand-600`,style:{width:msg.load+`%`}})}),' +
      'N.jsx(`div`,{className:`flex gap-2`,children:[msg.load===`hoi`&&btn(`Tải bộ nghe`,taiMay),msg.load===`hong`&&btn(`Tải lại`,taiMay),msg.load===`xong`&&btn(`Nói tiếng Trung`,trung),msg.load!==`xong`&&btn(`Để AI nghe`,()=>auto(void 0,`zh`)),x]})]}),\n',
  ],
  ['      !msg.lang&&N.jsx(`div`,{className:`flex justify-end`,children:x}),', '      !msg.lang&&msg.load==null&&N.jsx(`div`,{className:`flex justify-end`,children:x}),'],
]
let s = fs.readFileSync(F, 'utf8')
if (s.includes('/*pc-nghe-trung*/')) console.log(F, 'đã vá')
else {
  for (const [a, b] of EDITS) {
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${F}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
  }
  fs.writeFileSync(F, s)
  console.log(F, 'vá', EDITS.length, 'chỗ')
}
