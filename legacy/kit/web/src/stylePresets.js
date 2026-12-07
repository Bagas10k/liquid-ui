// Optional recipes, never a replacement for the application's authoritative tokens.
const glass=(id,name,description,use,variant,tokens,style,material)=>({id,name,description,use,family:'glass',variant,tokens,...(style?{style,material}:{}),motion:{preset:'expand',duration:460,bounce:.12}});
const volume=(id,name,color,use,depth=.72)=>({id,name,description:'Material berwarna dengan absorpsi dan cahaya internal virtual.',use,family:'volume',volume:{color,depth,scatter:.32,highlight:.62,bloom:.22,angle:-125,radius:.5,grain:.012},motion:{preset:'press',duration:320,bounce:.09}});
const field=(id,name,description,use,kind,colors,extras={})=>({id,name,description,use,family:'gradient',gradient:{kind,colors,spread:.36,warp:.35,angle:-35,grain:.015,seed:27,phase:0,...extras},motion:{preset:'none',duration:0,bounce:0}});
const list=[
 glass('crystal-clear','Crystal Clear','Kaca jernih, detail latar dan kilauan halus.','Floating control, bubble','clear',{blur:1.8,edgeClarity:.25,iridescence:.18,refraction:15}),
 glass('prismatic-lens','Prismatic Lens','Refraksi tepi dan pemisahan RGB lebih terlihat.','Accent kecil, demonstrasi optik','clear',{blur:0,refraction:27,edge:28,dispersion:.065,iridescence:.34,highlight:.48,ior:1.55}),
 glass('silk-frost','Silk Frost','Gaussian blur halus, kontras lebih tenang.','Dialog, panel','regular',{blur:22,tint:.3,edgeClarity:.08,iridescence:.06,filmRoughness:45}),
 glass('quiet-toolbar','Quiet Toolbar','Material regular, kilau minimal.','Toolbar, navigasi','regular',{blur:8,refraction:8,tint:.28,highlight:.24,iridescence:.07}),
 glass('obsidian-morph','Obsidian Morph','Hitam, kecerahan naik saat bentuk menciut.','Quick capture, tombol sekunder','clear',{highlight:.58,lightAngle:-306,ior:1.39},'obsidian',{color:'#20242c',compressionLight:.08,gradient:.055}),
 glass('sapphire-action','Sapphire Action','Aksen biru pekat dengan rim optik.','Primary action','clear',{highlight:.48,iridescence:.15},'prominent',{color:'#1951fc',opacity:.88,gradient:.06}),
 glass('emerald-tint','Emerald Tint','Hijau transparan, pantulan lembut.','Status atau tindakan positif','clear',{iridescence:.12},'tinted',{color:'#258e79',opacity:.55}),
 glass('rose-tint','Rose Tint','Warna rose dengan kilau terkendali.','Aksen, bukan satu-satunya sinyal status','clear',{iridescence:.1},'tinted',{color:'#c94c74',opacity:.62}),
 volume('midnight-sapphire','Midnight Sapphire','#03195b','Tombol premium tema gelap',.83),
 volume('royal-cobalt','Royal Cobalt','#0b2cb1','CTA dengan kontras kuat',.78),
 volume('electric-blue','Electric Blue','#1951fc','Primary action berwarna',.72),
 volume('azure-glow','Azure Glow','#3781fc','Tombol, pill, badge dekoratif',.64),
 volume('glacier-cyan','Glacier Cyan','#8cd5fc','Aksen lembut',.48),
 volume('pearl-ice','Pearl Ice','#cbe9fd','Material terang dan lembut',.34),
 field('peach-mesh','Peach Mesh','Pertemuan titik warna peach, lavender dan biru.','Hero, onboarding','mesh',['#eed9d4','#ed8d91','#b3c7ed','#f7e7ce'],{spread:.32}),
 field('nocturnal-aurora','Nocturnal Aurora','Pita cahaya dingin di ruang gelap.','Hero, AI workspace','aurora',['#080d24','#2347b5','#8458e4','#57d5b8'],{spread:.2,warp:.5}),
 field('prism-beam','Prism Beam','Spektrum cahaya terkonsentrasi mengikuti lengkung.','Splash, branding','prism',['#090b16','#eb5539','#ffde83','#82e5ff','#2949da','#ab51f2'],{spread:.16,warp:.5}),
 field('fluid-pop','Fluid Pop','Medan warna organik yang mengalir.','Branding, creative tools','fluid',['#222e75','#ed7769','#ebc65b','#755eea'],{spread:.28,warp:.85}),
 field('atmospheric-fog','Atmospheric Fog','Kabut biru pucat dan horizon lembut.','Login, halaman tenang','atmosphere',['#f2f6fa','#8aaccd','#c3d9f2','#f9e3d8'],{spread:.46,warp:.15}),
 field('grain-editorial','Grain Editorial','Medan warna hangat dengan grain yang stabil.','Poster, editorial','mesh',['#181531','#bd3763','#ea934d','#6854c5'],{grain:.07,spread:.28}),
 field('sculptural-silk','Sculptural Silk','Lipatan cahaya menyerupai permukaan tiga dimensi.','Branding, hero','sculptural',['#e6edf6','#7098c8','#182e6c','#faf5f0'],{spread:.32,warp:.5}),
 field('solar-halo','Solar Halo','Cincin cahaya hangat dengan inti gelap.','AI indicator, splash','halo',['#090a17','#ed4f37','#ffb453','#ffdacf'],{spread:.14,warp:.2}),
 field('polar-bloom','Polar Bloom','Pendar warna dingin dari dua sumber cahaya.','Hero, ambient background','mesh',['#0c1a37','#325de8','#49d6d4','#b5a9f9'],{spread:.44,warp:.4}),
 field('neutral-workspace','Neutral Workspace','Gradasi hampir netral untuk UI padat.','ERP, dashboard, panel','atmosphere',['#f5f7f9','#cbd8df','#e3ebef','#e9e4de'],{spread:.55,grain:.006,warp:0})
];
function deepFreeze(o){if(o&&typeof o==='object'){Object.values(o).forEach(deepFreeze);Object.freeze(o);}return o;}
export const styleTemplates=deepFreeze(list);
export function getStyleTemplate(id){const p=styleTemplates.find(p=>p.id===id);if(!p)throw new RangeError('Unknown style: '+id);return JSON.parse(JSON.stringify(p));}
export function listStyleTemplates(family){return styleTemplates.filter(p=>!family||p.family===family).map(p=>getStyleTemplate(p.id));}
