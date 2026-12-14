const N=128,L=N*N
function transform2D(re,im,inverse){
 for(const step of [1,N])for(let l=0;l<N;l++){
  const offset=step===1?l*N:l
  for(let j=0,i=1;i<N;i++){
   let bit=N/2
   for(;j&bit;bit>>=1)j^=bit
   j^=bit
   if(i<j){const a=offset+i*step,b=offset+j*step;for(const arr of [re,im]){const t=arr[a];arr[a]=arr[b];arr[b]=t}}
  }
  for(let len=2;len<=N;len*=2)for(let k=0;k<len/2;k++){
   const angle=(inverse?2:-2)*Math.PI*k/len,c=Math.cos(angle),s=Math.sin(angle)
   for(let i=k;i<N;i+=len){
    const a=offset+i*step,b=a+len/2*step,r=c*re[b]-s*im[b],q=s*re[b]+c*im[b]
    re[b]=re[a]-r;im[b]=im[a]-q;re[a]+=r;im[a]+=q
   }
  }
 }
}

export function startImage(root,t){
 const slider=root.querySelector('input'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
 const channels=[]
 const source=new Image()
 function reconstruct(){
 const k=+slider.value,keep=Math.min(N,k*2+1)
 root.querySelector('output').textContent=(keep*keep)+' / 16384'
 root.querySelector('#guess').textContent=t(k===64?'finished':'fft')
 if(!channels.length)return
 const out=ctx.createImageData(N,N)
 channels.forEach(([real,imag],ch)=>{
 const r=real.slice(),q=imag.slice()
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.min(x,N-x)>k||Math.min(y,N-y)>k){r[y*N+x]=0;q[y*N+x]=0}
 transform2D(r,q,true)
 for(let i=0;i<L;i++){out.data[i*4+ch]=r[i]/L;out.data[i*4+3]=255}
 })
 ctx.putImageData(out,0,0)
 }
 slider.oninput=reconstruct
 source.onload=()=>{
 if(!canvas.isConnected)return
 ctx.fillStyle='#154553';ctx.fillRect(0,0,N,N);ctx.drawImage(source,0,0,N,N)
 const raw=ctx.getImageData(0,0,N,N).data
 for(let c=0;c<3;c++){
 const real=Float64Array.from({length:L},(_,i)=>raw[i*4+c]),imag=new Float64Array(L)
 transform2D(real,imag,false);channels.push([real,imag])
 }
 reconstruct()
 }
 source.src=document.querySelector('#identity img').src
}
