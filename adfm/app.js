const palette=['#cbff43','#70e7bc','#5dd9e8','#ff9b63','#a992ff','#f5dd74','#f18ac0'];
const modalityOrder=['Image','Video','Text / Log','Time Series','Tabular','Graph','General / Multimodal'];
const modalities=modalityOrder.filter(m=>PAPERS.some(p=>p.modality===m));
const colors=Object.fromEntries(modalities.map((m,i)=>[m,palette[i%palette.length]]));
let activeModality='All', activeTax='All', limit=50;
document.querySelector('#hero-total').textContent='200+';
document.querySelector('#hero-modalities').textContent=6;
document.querySelector('#hero-years').textContent='2023–2027';

const taxonomyImages={alignment:'assets/taxonomy-alignment.png',learning:'assets/taxonomy-learning.png',measurement:'assets/taxonomy-measurement.png'};
function renderTax(key){const t=TAXONOMY[key];document.querySelector('#tax-question').textContent=t.q;document.querySelector('#tax-title').textContent=t.title;document.querySelector('#tax-desc').textContent=t.desc;const image=document.querySelector('#tax-detail-image');image.src=taxonomyImages[key];image.alt=`Method families for ${t.title}.`;document.querySelector('#branch-grid').innerHTML=t.branches.map((b,i)=>`<article class="branch branch-level"><small>0${i+1}</small><h4>${b}</h4></article>`).join('')}
document.querySelectorAll('.stage').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.stage').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-selected','false')});btn.classList.add('active');btn.setAttribute('aria-selected','true');renderTax(btn.dataset.stage)}));renderTax('alignment');

const modalityCounts=Object.fromEntries(modalities.map(m=>[m,PAPERS.filter(p=>p.modality===m).length]));
let offset=0;const stops=modalities.map(m=>{const start=offset;offset+=modalityCounts[m]/PAPERS.length*100;return `${colors[m]} ${start}% ${offset}%`});
document.querySelector('#donut').style.background=`conic-gradient(${stops.join(',')})`;document.querySelector('#donut-total').textContent='200+';document.querySelector('#landscape-total').innerHTML='200+ papers<sup aria-hidden="true">*</sup>';
document.querySelector('#bars').innerHTML=modalities.map(m=>`<button class="bar" data-modality="${m}"><span class="bar-name"><i style="background:${colors[m]}"></i>${m}</span><span class="bar-track"><span class="bar-fill" style="width:${modalityCounts[m]/Math.max(...Object.values(modalityCounts))*100}%;background:${colors[m]}"></span></span><span class="bar-count">${modalityCounts[m]}</span></button>`).join('');

const taxonomyDimensions=[
  {title:'Input Alignment',field:'taxAlignment',categories:['Feature-Level Alignment','Description-Level Alignment','GPFM Representation-Level Alignment']},
  {title:'Knowledge Learning',field:'taxLearning',categories:['Knowledge Engineering','Knowledge Adaptation','Knowledge Pretraining']},
  {title:'Anomaly Measurement',field:'taxMeasurement',categories:['Reconstructive Measurement','Comparative Measurement','Discriminative Measurement']}
];
const taxCounts={};taxonomyDimensions.forEach(d=>d.categories.forEach(c=>taxCounts[c]=PAPERS.filter(p=>p[d.field].includes(c)).length));
const maxTaxCount=Math.max(...Object.values(taxCounts));
document.querySelector('#tax-stats').innerHTML=taxonomyDimensions.map((d,i)=>{const covered=PAPERS.filter(p=>p[d.field].length).length;return `<div class="tax-stat"><div class="tax-stat-title"><span>${['01','02','03'][i]}</span><b>${d.title}</b><strong>${covered}</strong></div>${d.categories.map(c=>`<button data-tax="${c}"><span>${c}</span><i><em style="width:${taxCounts[c]/maxTaxCount*100}%"></em></i><b>${taxCounts[c]}</b></button>`).join('')}</div>`}).join('');

const filters=document.querySelector('#filters');filters.innerHTML=['All',...modalities].map(m=>`<button class="${m==='All'?'active':''}" data-filter="${m}">${m}</button>`).join('');
const taxSelect=document.querySelector('#tax-filter');taxonomyDimensions.forEach(d=>taxSelect.insertAdjacentHTML('beforeend',`<optgroup label="${d.title}">${d.categories.map(c=>`<option value="${c}">${c}</option>`).join('')}</optgroup>`));
function scholar(p){return p.url||`https://scholar.google.com/scholar?q=${encodeURIComponent(p.title)}`}
function taxonomyBadges(p){return taxonomyDimensions.flatMap(d=>p[d.field].map(c=>`<span title="${d.title}">${c}</span>`)).join('')}
function paperCard(p){const pdf=p.pdf?`<a class="resource pdf" href="${p.pdf}" target="_blank" rel="noopener">PDF</a>`:'<span class="resource disabled">PDF —</span>';const code=p.code?`<a class="resource code" href="${p.code}" target="_blank" rel="noopener">Code</a>`:'<span class="resource disabled">Code —</span>';return `<article class="paper-card"><div class="paper-year">${p.year}</div><div class="paper-main"><div class="paper-badges"><span style="--tag:${colors[p.modality]}">${p.modality}</span>${taxonomyBadges(p)}</div><h3><a href="${scholar(p)}" target="_blank" rel="noopener">${p.title}</a></h3><p>${p.authors}</p><div class="paper-meta"><span>${p.venue}</span></div><div class="paper-resources">${pdf}${code}</div></div></article>`}
function getVisible(){const term=document.querySelector('#search').value.trim().toLowerCase();return PAPERS.filter(p=>(activeModality==='All'||p.modality===activeModality)&&(activeTax==='All'||taxonomyDimensions.some(d=>p[d.field].includes(activeTax)))&&[p.title,p.authors,p.venue,p.year,p.key].join(' ').toLowerCase().includes(term)).sort((a,b)=>(Number(b.year)||0)-(Number(a.year)||0)||a.title.localeCompare(b.title))}
function renderPapers(){const visible=getVisible();document.querySelector('#visible-count').textContent=visible.length;document.querySelector('#paper-groups').innerHTML=visible.slice(0,limit).map(paperCard).join('')||'<p class="empty">No matching papers found.</p>';const more=document.querySelector('#load-more');more.hidden=visible.length<=limit;more.textContent=`Show ${Math.min(50,Math.max(0,visible.length-limit))} more papers`}
filters.addEventListener('click',e=>{if(!e.target.matches('button'))return;activeModality=e.target.dataset.filter;limit=50;filters.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===e.target));renderPapers()});
document.querySelector('#bars').addEventListener('click',e=>{const b=e.target.closest('[data-modality]');if(!b)return;activeModality=b.dataset.modality;limit=50;filters.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.filter===activeModality));document.querySelector('#papers').scrollIntoView({behavior:'smooth'});renderPapers()});
document.querySelector('#tax-stats').addEventListener('click',e=>{const b=e.target.closest('[data-tax]');if(!b)return;activeTax=b.dataset.tax;taxSelect.value=activeTax;limit=50;document.querySelector('#papers').scrollIntoView({behavior:'smooth'});renderPapers()});
taxSelect.addEventListener('change',()=>{activeTax=taxSelect.value;limit=50;renderPapers()});
document.querySelector('#search').addEventListener('input',()=>{limit=50;renderPapers()});document.querySelector('#load-more').addEventListener('click',()=>{limit+=50;renderPapers()});
document.querySelector('#reset').addEventListener('click',()=>{activeModality=activeTax='All';limit=50;document.querySelector('#search').value='';taxSelect.value='All';filters.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.filter==='All'));renderPapers()});renderPapers();

const citations={text:'Tan, Y., Liu, Y., Pan, J., Li, S., Yan, K., Zuo, E., Xia, F., & Pan, S. “Anomaly Detection Foundation Models: A Survey.” Manuscript, 2027.',bibtex:'@article{tan2027adfm,\n  title={Anomaly Detection Foundation Models: A Survey},\n  author={Tan, Yue and Liu, Yixin and Pan, Junjun and Li, Shiyuan and Yan, Kehan and Zuo, Enguang and Xia, Feng and Pan, Shirui},\n  year={2027},\n  note={Manuscript}\n}'};
document.querySelectorAll('[data-cite]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-cite]').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelector('#citation-text').textContent=citations[b.dataset.cite]}));document.querySelector('#copy-cite').addEventListener('click',async e=>{await navigator.clipboard.writeText(document.querySelector('#citation-text').textContent);e.target.textContent='Copied';setTimeout(()=>e.target.textContent='Copy',1200)});
document.querySelector('.menu').addEventListener('click',e=>{const n=document.querySelector('.nav-links');n.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',n.classList.contains('open'))});document.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click',()=>document.querySelector('.nav-links').classList.remove('open')));
