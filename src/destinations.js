// Approximate city or park anchors. Country names are separate from their landmark towns.
export const destinations=[
 ['amsterdam','NL',4.904,52.368,'阿姆斯特丹','Amsterdam','运河山墙屋'],
 ['leiden','NL',4.49,52.16,'莱顿','Leiden','De Valk 风车'],
 ['utrecht','NL',5.122,52.091,'乌特勒支','Utrecht','Domtoren 钟塔'],
 ['zuid','NL',4.58,52.405,'南肯讷默兰国家公园','Nationaal Park Zuid-Kennemerland','海岸沙丘','Zuid-Kennemerland','National Park Zuid-Kennemerland','national park zuid-kennemerla'],
 ['vienna','AT',16.373,48.208,'维也纳','Wien','圣斯蒂芬大教堂','Vienna'],
 ['prague','CZ',14.42,50.087,'布拉格','Praha','查理大桥','Prague'],
 ['kl','MY',101.687,3.14,'吉隆坡','Kuala Lumpur','双子塔','KL'],
 ['paris','FR',2.352,48.857,'巴黎','Paris','埃菲尔铁塔'],
 ['nice','FR',7.262,43.71,'尼斯','Nice','天使湾与蓝椅'],
 ['marseille','FR',5.37,43.297,'马赛','Marseille','守护圣母圣殿'],
 ['matterhorn','CH',7.659,45.977,'马特洪峰','Matterhorn','马特洪峰','Cervino'],
 ['vaduz','LI',9.52,47.14,'瓦杜兹','Vaduz','瓦杜兹城堡'],
 ['malaysia','MY',102,4,'马来西亚','Malaysia','双子塔'],
 ['switzerland','CH',8.23,46.8,'瑞士','Schweiz','马特洪峰','Switzerland','Suisse'],
 ['liechtenstein','LI',9.55,47.17,'列支敦士登','Liechtenstein','瓦杜兹城堡']
].map(([id,country,lon,lat,zh,local,caption,...aliases])=>({id,country,lon,lat,names:[zh,local,local],caption,aliases,art:({malaysia:'kl',switzerland:'matterhorn',liechtenstein:'vaduz'})[id]||id}))
const key=n=>n.toLowerCase().replace(/[\s-]/g,'')
export const lookup=(catalog,n)=>catalog.find(p=>[...p.names,...(p.aliases||[])].some(s=>key(s)===key(n)))
