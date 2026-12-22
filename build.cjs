const fs=require('fs'),es=require('esbuild')
const txt=p=>fs.readFileSync(p,'utf8').trim()
const js=es.buildSync({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,target:'es2020',legalComments:'inline',
  loader:{'.jpg':'dataurl','.jpeg':'dataurl','.png':'dataurl','.webp':'dataurl'}
}).outputFiles[0].text
const licenses='Natural Earth via world-atlas 2.0.2\n'+txt('src/land.LICENSE')+'\n'+['three','suncalc','d3-geo','d3-array','internmap'].map(pkg=>pkg+'\n'+txt((fs.existsSync('node_modules/'+pkg)?'':'../')+'node_modules/'+pkg+'/LICENSE')).join('\n\n')
const html=txt('src/layout.html').replace('BAYES_ART','data:image/png;base64,'+fs.readFileSync('src/bayes.png').toString('base64')).replace('/*CSS*/',()=>txt('src/style.css')+'\n'+txt('src/night.css')+'\n'+txt('src/theme.css')).replace('/*JS*/',()=>js.replaceAll('</script','<\\/script')).replace('<!--MIT-->','<!--\n'+licenses+'\n-->')
fs.mkdirSync('play',{recursive:true})
fs.writeFileSync('play/index.html',html)
console.log('play/index.html',Buffer.byteLength(html))


