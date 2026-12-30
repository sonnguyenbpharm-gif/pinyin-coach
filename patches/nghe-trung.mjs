// Micro ô nhập Luyện câu: tiếng Trung nghe bằng máy nghe chạy ngay trên máy (assets/nghe-trung*.js), AI máy chủ là dự phòng. Tiếng Việt giữ nguyên.
// Chạy từ thư mục gốc repo, sau da-tim.mjs, trước linh-vat.mjs: node patches/nghe-trung.mjs. Chạy lại nhiều lần không sao.
import fs from 'fs'
const F = 'assets/index-Ctw_Wxtz.js'
const TRUNG = `  /*pc-nghe-trung*/
  // tiếng Trung: máy nghe chạy trên máy người học, chữ ra dần; giọng không gửi đi. Hỏng thì chuyển sang AI máy chủ
  const mod=()=>window.__pcNgheTrung?Promise.resolve(window.__pcNgheTrung):import(\`./nghe-trung.js\`).then(m=>window.__pcNgheTrung=m),
    trung=async()=>{
      cp();setMsg(null);setLang(\`zh\`);wav.current=null;
      const m=window.__pcNgheTrung||await mod().catch(()=>null);
      if(!m||!window.Worker||!window.WebAssembly)return auto(void 0,\`zh\`);
      if(!m.daTai()&&navigator.connection?.saveData)return auto(void 0,\`zh\`); // đang tiết kiệm dữ liệu: không tự tải 43 MB
      const c=new xp;let phien=null,timer=0,cho=0,xongRoi=!1,voiced=0,ghi=null,lai=!1;
      const me={__pc:{stop:()=>end(),abort:()=>{don();c.cleanup();if(dev.current===me)dev.current=null}}},
        mine=()=>dev.current===me&&!gone.current,
        don=()=>{clearInterval(timer);clearTimeout(cho);phien?.huy();phien=null},
        end=im=>{
          if(!mine()||xongRoi)return;xongRoi=!0;clearInterval(timer);
          if(im){me.__pc.abort();setSt(\`idle\`);return setMsg({err:\`Không nghe thấy tiếng nói. Chạm micro rồi nói lại.\`})}
          setSt(\`busy\`);phien?.het();
          ghi=c.stop().then(({blob})=>Cc(blob)).then(x=>{wav.current=x}).catch(()=>{});
          may.then(()=>{if(mine())cho=setTimeout(loi,8e3)})},
        loi=()=>{if(!mine())return;me.__pc.abort();setSt(\`idle\`);setMsg({err:m.daTai()?\`Bộ nghe trên máy bị lỗi. Bạn nói lại, hoặc để AI nghe.\`:\`Chưa tải được bộ nghe. Kiểm tra mạng, hoặc để AI nghe.\`,lang:\`zh\`})},
        xong=t=>{
          if(!mine())return;clearTimeout(cho);phien=null;
          if(!t)return trong();
          dev.current=null;setSt(\`idle\`);
          // máy nghe trả <unk> khi âm không giống tiếng Trung
          const la=(t.match(/<?unk>/g)||[]).length;t=t.replace(/<?unk>/g,\`\`).trim();
          if(la&&la*3>=t.length)return setMsg({err:\`Nghe chưa giống tiếng Trung. Bạn đang nói tiếng Việt?\`,lang:\`zh\`,sai:!0});
          use(t,\`zh\`,!0)},
        // nghe trực tiếp không ra chữ: nghe lại từ bản ghi trên máy, vẫn không ra thì tự nhờ AI máy chủ
        trong=async()=>{
          const ma=m.soDo()+\` · tiếng \`+Math.round(voiced)+\` ms\`;
          await ghi;if(!mine())return;
          if(!lai&&wav.current){lai=!0;cho=setTimeout(loi,1e4);
            const b=await new Response(wav.current).arrayBuffer();if(!mine())return;
            const q=new Int16Array(b.slice(44)),x=new Float32Array(q.length);for(let i=0;i<q.length;i++)x[i]=q[i]/32768;
            return m.ngheBanGhi(x,{xong,loi})}
          dev.current=null;setSt(\`idle\`);
          if(wav.current&&voiced>=400&&consent()){send(\`zh\`);return setMsg({note:\`Máy chưa nghe ra, AI đang nghe lại… (\`+ma+\`)\`})}
          setMsg({err:\`Chưa nghe ra câu này. Bạn nói lại gần micro hơn nhé.\`,ma,lang:\`zh\`})};
      dev.current=me;setSt(\`open\`);S9();p_();
      // bộ nghe mở (lần đầu thì tải) song song với lúc nói; tiếng nói được giữ lại chờ, không mất chữ đầu
      const may=m.mo(x=>{mine()&&setMsg({note:\`Lần đầu: đang tải bộ nghe tiếng Trung, 43 MB, chỉ một lần… \`+x+\`%\`,tai:()=>{const x=wav.current;me.__pc.abort();setSt(\`idle\`);setMsg(null);wav.current=x;nhoAI(\`zh\`)}})}).then(()=>{mine()&&setMsg(null)},()=>{});
      try{await c.start()}catch(e){c.cleanup();if(mine()){dev.current=null;setMsg({err:bp(e)});setSt(\`idle\`)}return}
      if(!mine())return c.cleanup();
      let chu=\`\`,lucChu=0;
      phien=await m.bat(c.source,{chu:t=>{if(!mine())return;chu=t;lucChu=performance.now();const py=y9&&u_?r1(__pcSo(C9(t.replace(/<?unk>/g,\`\`)))):\`\`;py&&onDraft(py)},xong,loi});
      if(!mine())return phien?.huy(),c.cleanup();
      setSt(\`rec\`);
      let noise=.01,t0=performance.now(),lastV=t0,prev=t0;
      timer=setInterval(()=>{
        if(!mine())return clearInterval(timer);
        const now=performance.now(),l=c.level()/6,dt=now-prev;prev=now;
        if(l>0&&now-t0>300)noise=l<noise?l:noise+(l-noise)*.003;
        if(l>Math.max(.0025,noise*3))voiced+=dt,lastV=now;
        if(dot.current)dot.current.style.transform=\`scale(\`+(1+Math.min(1,l*20))+\`)\`;
        // hết câu: ngừng nói 0,65 giây (chưa ra chữ nào thì chờ 2,5 giây, để tiếng động lúc mở micro không ngắt lời); phòng ồn thì 1,3 giây không ra thêm chữ nào
        if(now-t0>15e3||voiced>=200&&now-lastV>(chu?650:2500)&&now-lucChu>350||chu&&now-lucChu>1300)end();
        else if(!chu&&voiced<200&&now-t0>7e3)end(!0)
      },50)},
    noi=l=>{try{localStorage.setItem(\`pc-mic-tieng\`,l)}catch{}return l===\`zh\`?trung():live(l)},
    truoc=()=>{try{return localStorage.getItem(\`pc-mic-tieng\`)===\`vi\`?\`vi\`:\`zh\`}catch{return\`zh\`}},
    // đổi tiếng ngay khi đang nghe: bỏ đoạn đang thu, nghe lại bằng tiếng kia
    doi=l=>{const c=rec.current;rec.current=null;finish.current=null;c?.cleanup();try{dev.current?.__pc.abort()}catch{}dev.current=null;setSt(\`idle\`);noi(l)};
  v.useEffect(()=>{mod().catch(()=>{})},[]);
  const nhoAI=l=>l===\`zh\`&&wav.current?consent()&&(setLang(l),send(l)):auto(\`AI đang nghe. Bạn nói lại câu đó nhé.\`,l);
`
const EDITS = [
  [
    '  const pick=l=>{setMenu(!1);live(l)};\n  v.useEffect(()=>{\n    if(!menu)return;\n    const out=e=>{root.current?.contains(e.target)||setMenu(!1)},esc=e=>{e.key===`Escape`&&setMenu(!1)};\n    document.addEventListener(`pointerdown`,out);document.addEventListener(`keydown`,esc);\n    return()=>{document.removeEventListener(`pointerdown`,out);document.removeEventListener(`keydown`,esc)}},[menu]);\n',
    TRUNG,
  ],
  ['    [menu,setMenu]=v.useState(!1),\n', ''],
  // chạm micro là thu ngay, theo tiếng dùng lần trước (lần đầu: tiếng Trung)
  ['if(st===`idle`){setMsg(null);S9();p_();return setMenu(!menu)}', 'if(st===`idle`)return noi(truoc());'],
  ['"aria-expanded":menu,', ''],
  ['msg.err&&N.jsx(`div`,{children:msg.err}),', 'msg.err&&N.jsx(`div`,{children:msg.err}),msg.ma&&N.jsx(`div`,{className:`text-xs text-slate-400`,children:`Mã micro: `+msg.ma}),'],
  ['N.jsxs(`div`,{className:`flex items-center gap-2 font-medium`,children:[st===`rec`&&', 'st!==`busy`&&N.jsx(`div`,{className:`flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800`,role:`group`,"aria-label":`Tiếng đang nghe`,children:[[`zh`,`Tiếng Trung`],[`vi`,`Tiếng Việt`]].map(([k,x])=>N.jsx(`button`,{type:`button`,"aria-pressed":lang===k,onClick:()=>{lang===k||doi(k)},className:`flex-1 rounded-lg px-2 text-sm font-medium `+(lang===k?`bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-brand-100`:`text-slate-600 dark:text-slate-300`),style:{minHeight:44},children:x},k))}),N.jsxs(`div`,{className:`flex items-center gap-2 font-medium`,children:[st===`rec`&&'],
  ['st===`idle`&&!menu&&msg&&', 'st===`idle`&&msg&&'],
  ['btn(`Nói lại`,()=>live(msg.lang)),btn(`Để AI nghe`,()=>auto(`AI đang nghe. Bạn nói lại câu đó nhé.`,msg.lang))', 'btn(`Nói lại`,()=>noi(msg.lang)),msg.sai?btn(`Tiếng Việt`,()=>doi(`vi`)):btn(`Để AI nghe`,()=>nhoAI(msg.lang))'],
  [/    st===`idle`&&menu&&N\.jsx\(`div`.*\n/, ''],
  ['body:wav.current,signal:AbortSignal.timeout(15e3)})', 'body:wav.current,signal:AbortSignal.timeout(25e3)})'],
  [
    '      msg?.note&&N.jsx(`div`,{className:`text-xs text-slate-500`,children:msg.note})]}),',
    '      msg?.note&&N.jsx(`div`,{className:`text-xs text-slate-500`,role:`status`,children:msg.note}),st===`busy`&&msg?.tai&&N.jsx(`div`,{className:`flex`,children:btn(`Để AI nghe`,msg.tai)})]}),',
  ],
]
let s = fs.readFileSync(F, 'utf8')
if (s.includes('/*pc-nghe-trung*/')) console.log(F, 'đã vá')
else {
  for (const [a, b] of EDITS) {
    const n = s.split(a).length - 1
    if (n !== 1 && !(a instanceof RegExp && n)) throw new Error(`${F}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
  }
  fs.writeFileSync(F, s)
  console.log(F, 'vá', EDITS.length, 'chỗ')
}
