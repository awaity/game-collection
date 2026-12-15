// Rasterise our vector cape once. No network or remote artwork is used.
import { readFile, writeFile } from 'node:fs/promises';
import { launchBrowser } from './browser.mjs';
const browser=await launchBrowser();
try {
  const page=await browser.newPage();
  const art=await readFile('shared/brand/cape.svg','utf8');
  const data=await page.evaluate(async art=>{
    const cv=document.createElement('canvas');cv.width=2400;cv.height=760;
    const c=cv.getContext('2d'),image=new Image();image.src='data:image/svg+xml,'+encodeURIComponent(art);
    await image.decode();
    const sky=c.createLinearGradient(0,0,0,540);sky.addColorStop(0,'#a2e0eb');sky.addColorStop(1,'#ecf9e4');
    c.fillStyle=sky;c.fillRect(0,0,2400,760);
    const oval=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()};
    for(const [x,y] of [[120,289],[676,174],[1536,198],[2319,120]]){
      for(let i=0;i<7;i++)oval(x-139+i*42,y-11,67,32+Math.sin(i/6*Math.PI)*51,'#fffcf0');
      oval(x,y+17,235,20,'#fffcf0');
    }
    for(let i=0;i<28;i++)oval(97*i,561,149,56+53*Math.sin(i*.6+1)**2,'#9bd6c9');
    c.fillStyle='#87dad3';c.fillRect(0,538,2400,223);
    let seed=73;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<83;i++)oval(rnd()*2400,538+rnd()*195,14+rnd()*44,1+rnd()*3,'#fffeecaf');
    c.drawImage(image,1340,165,1290,555);
    for(let i=0;i<4;i++){
      const x=400+i*127,y=382-85*Math.sin(i*1.5);
      c.beginPath();c.moveTo(x-23,y);c.quadraticCurveTo(x-9,y-3,x,y+11);c.quadraticCurveTo(x+7,y-4,x+24,y-5);c.strokeStyle='#4b968d';c.lineWidth=6;c.lineCap='round';c.stroke();
    }
    // Shore plants in the foreground leave a clear band for the heading.
    for(let i=0;i<75;i++){
      const x=rnd()*810,y=507+x*.32+rnd()*120;
      oval(x,y,48+rnd()*65,55+rnd()*38,['#519b78','#84bc73','#6db788','#b2d26e'][i%4]);
      for(let j=0;j<3;j++)oval(x+rnd()*60-30,y-rnd()*45,10,11,j===0?'#ffbd63':'#fff9da');
    }
    const pic=c.getImageData(0,0,2400,760);
    for(let i=0;i<pic.data.length;i+=4){const grain=(rnd()-.5)*13;for(let k=0;k<3;k++)pic.data[i+k]+=grain;}
    c.putImageData(pic,0,0);
    return cv.toDataURL('image/webp',.9).split(',')[1];
  },art);
  await writeFile('apps/portal/public/wash/coast.webp',Buffer.from(data,'base64'));
}finally{await browser.close()}
