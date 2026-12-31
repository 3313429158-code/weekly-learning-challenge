const palette={x:'#392934',w:'#fffdf0',a:'#ffb842',o:'#ec7832',b:'#ad4d32',c:'#ffe1ad',r:'#ff6351',p:'#ffada6',d:'#635164',m:'#795039',y:'#ffe54b',u:'#649efd',v:'#4266be',s:'#99edff',t:'#319392',g:'#78d85a',h:'#358753',z:'#b4acbd',k:'#675196',l:'#b593ff'}
const sprites={
moon:`.....xx........
....xyyx...x...
.....xayx.xyx..
......xayx.x...
.......xyyx....
...x...xyyx....
.......xyyx....
......xayyx....
.x...xayyyx....
.xyxxayyyx.....
..xyyyyyx......
...xxxxx.......`,
sun:`......x......
...x..x..x...
....xxxxx....
.x.xayyyax.x.
..xayywyyax..
..xyywwyyyx..
xxxyyyyyyyxxx
..xyyyyyyyx..
..xayyyyya x..
.x.xaaa aax.x.
....xxxxx....
...x..x..x...
......x......`.replaceAll(' ',''),

slime:`......xx.......
.....xggx......
.....xggx......
...xxggggxx....
..xwwggggggx...
.xwwggggggggx..
.xwgggggggggx..
xggxxggggxxggx.
xggxxggggxxggx.
xppgggxxgggppx.
xhgggggggggghx.
.xhhhhhhhhhhx..
..xxxxxxxxxx...`,
fish:`.......xxx......
.....xxuuux.....
....xsssssxx..xx
..xxsssssssuuxux
.xssxxsswsssuux.
xwssxxsswsssuux.
xwwwwwsssssuvxux
.xxwwwwwwwwxx.xx
...xxxxuuxx.....
.......xx.......`,
key:`....xxxx........
...xyyyyx.......
..xyywwyyx......
..xywxxwyx......
..xyyxxayyxxxxx.
..xyaaaayyyyyyyx
...xyaaaaxayaya x
....xxxxx.xx.xx.`.replaceAll(' ',''),
blocks:`..xxxxxx......
..xwssux......
..xssuux......
..xuuuux......
..xxxxxx......
..xwyayxxxxxx.
..xyyayxwgggx.
..xyaoyxgghhx.
..xxxxxxhhhhhx
..xwllkx xxxxx.
..xllkkx......
..xkkkkx......
..xxxxxx......`.replaceAll(' ',''),
bubbles:`...xxxx.........
..xwssux..xxx...
.xwwsssuxxwppx..
.xwssssuxxpprx..
.xssssuux.xrx...
..xssuux..xx....
...xxxx.xxxx....
.......xwgggx...
..xxx.xwwggghx..
.xwyyxxggggghx..
.xyaoxxgggghhx..
..xxx..xgghhx...
........xxxx....`,
door:`....xxxxxx....
..xxmmccmmxx..
.xmcxxxxxxcmx.
.xmxoooobooxx.
xmxoobooobboxx
xcxoobooobboxx
xmxoobooobboxx
xmxooboooxxoxx
xcxoobooxyxoxx
xmxooboooxxoxx
xmxoobooobboxx
xmxoobooobboxx
xcxbbbboobbbxx
xxxxxxxxxxxxxx`,
cat:`..xx........xx....
.xoax......xaox...
.xapaxxxxxxaapx...
.xpwaaooooaawpx...
.xwwwaoaaoawwwx...
xwwwcwwwwwwcwwwx..
xwwxxwwwwwwxxwwx..
xwwxxwwwwwwxxwwx..
xppwwwwbwwwwwppx..
xwwwwwbwbwwwwwwx..
.xcwwwwwwwwwwcx...
..xbbrrrrrrbbx.xx.
..xorrbbbbrrxxxaax
..xaxwwwwwxwxxowx.
..xaxwwcwwxwxcox..
..xwxwwxwwxwxox...
..xcccxxcccxmx....
...xxx..xxx.......`,
coin:`...xxxxxx...
..xoyyyyox..
.xaywwyyyax.
.xywyaoayox.
xoyyyaoayyox
xayyaaoayyax
xayyaaoayyax
xayyaaoayyax
.xayyoooyox.
.xoayyyyaox.
..xoooooox..
...xxxxxx...`,
map:`.....xx.....xx..
...xxggxx.xxggx.
.xxggwgwwxggggx.
xgggswgggwggagx.
xwgsswgggwaarwx.
xgsswwgggwaagwx.
xssggwaagwaggsx.
xsgggwaaaaagssx.
xgaagawaagggssx.
xgaggggggwgssgx.
xggggxxggwgsggx.
xggxx..xxwggxxx.
xxx......xxx....`,
pad:`....xxxxxxx.....
..xxwwwwwwwxx...
.xwwwwwwwwwcwx..
.xwwxxwwwrwwcx..
xwwxxxxwwwwuwcx.
xwwxxxxwwgwwwcx.
xcwwxxwwwwwawcx.
xzcwwwwwwwwwczx.
xzzcxxxxxxxxczx.
xzzxx......xxzx.
.xx..........x..`,
book:`...xxxxxxxxxx.
..xwwwwwwwwwwx
.xmmmmmmmmmmxx
xoooooooooooxx
xobbbbbbbbboxx
xobwwwwwwwboxx
xobwwwwwwwboxx
xobbbbbbbbboxx
xobbbbbybbboxx
xobbbbbybbboxx
xobbbbbbbbboxx
xoooooooooooxx
.xxxxxxxxxxxx.`,
pair:`.......xxxxxxx..
......xwwwwwwwx.
......xwgggggwx.
.xxxxxxxgwwggwx.
xwwwwwwwxggggwx.
xwuuuuuwxgwwgwx.
xwuwwwuwxggggwx.
xwuwuwuwxwwwwwx.
xwuwwwuwxxxxxx..
xwuwuwuwx.......
xwuwuwuwx.......
xwuuuuuwx.......
xwwwwwwwx.......
.xxxxxxx........`,
spell:`.....xxxxx.....
....xwwsssx....
....xwssuux....
.xxxxwssuuxxxx.
xwwwwwsssssuuux
xwsssssssssuuux
xssssssxxxuuuux
.xssuux...xuux.
.xssuux...xuux.
xssuuuuxxxuuuux
xuuvvuuuuuuuvvx
.xxxxuuvvvxxxx.
....xuuuvvx....
.....xxxxx.....`,
gem:`...xxxxxxxxx...
..xwwsswssllx..
.xwswwsswslklx.
xwwswsssswlllxx
xssswsssswlllkx
.xuuusssulllkx.
..xvuusulllkx..
...xvusuulkx...
....xvuuukx....
.....xvukx.....
......xkx......
.......x.......`,
quill:`..........xxxx
........xxwwwx
.......xwwssux
......xwwssux.
.....xwwssxxx.
....xwwssuux..
....xwsxxxx...
....xsuuux....
...xmxxxx.....
..xmxx........
.xmx...xxxxx..
.x.....xuuux..
......xwwsuux.
......xuuuuvx.
.......xxxxx..`,
chest:`...xxxxxxxxxxx...
..xaayyyyyyyaax..
.xayaoooooooyyax.
.xayoorrroooayox.
.xayobbbbbooayox.
.xyyyyyyyyyyyyyx.
.xoaaaaxxxaaaao x.
.xxxxxxyayxxxxxx.
.xaybbbyxybbbya x.
.xaybooyyyoooyax.
.xaybooooooooyax.
.xoyyyyyyyyyyyox.
..xxxxxxxxxxxxx..`.replaceAll(' ',''),
lock:`...xxxxx...
..xwwwwwx..
.xwwxxxwwx.
.xwx...xwx.
.xwx...xwx.
xxxxxxxxxxx
xwwwwwwwwwx
xwzzzxxxzzx
xwzzzxxxzzx
xwzzzzxzzzx
xzzzzzzzzzx
.xxxxxxxxx.`,
star:`......x......
.....xyx.....
.....xyx.....
....xywyx....
xxxx ywwyyxxxx
xayyyyyyyyyax
.xayyyyyyyax.
..xayyyyyax..
...xyyyyyx...
..xyya aayyx..
..xyax.xayx..
..xx.....xx..`.replaceAll(' ',''),
heart:`.xxx...xxx.
xwp rxxxrrrx
xwrrrrrrrrx
xrrrrrrrrrx
xrrrrrrrrbx
.xrrrrrrbx.
..xrrrrbx..
...xrrbx...
....xbx....
.....x.....`.replaceAll(' ',''),
sound:`......x.......
.....xwx...x..
....xwwx....x.
.xxxxwwx.x...x
xwwwwwwx..x..x
xwwwwwwx..x..x
xzzzzwwx..x..x
.xxxxwzx.x...x
....xzzx....x.
.....xzx...x..
......x.......`,
mute:`......x........
.....xwx.......
....xwwx.......
.xxxxwwx.x...x.
xwwwwwwx..x.x..
xwwwwwwx...x...
xzzzzwwx..x.x..
.xxxxwzx.x...x.
....xzzx.......
.....xzx.......
......x........`,
flag:`..xxx..........
.xyyx..........
..xxxxxxxx.....
..xm xrrrrxxxx..
..xm xryyrrrrrx.
..xm xrrrrrrrrx.
..xm xbbbrrrrrx.
..xm xxxxbbbbbx.
..xm x...xxxxxx.
..xm x..........
..xm x..........
..xm x..........
..xxx..........`.replaceAll(' ','')}
const art={}
for(const [name,pattern] of Object.entries(sprites)){
  const rows=pattern.split('\n'),width=Math.max(...rows.map(r=>r.length)),layers={}
  function paint(layer,c,x,y){
    const colors=layers[layer]??={}
    colors[c]=(colors[c]||'')+'M'+x+' '+y+'h1v1h-1z'
  }
  rows.forEach((row,y)=>[...row].forEach((c,x)=>{
    if(!palette[c])return
    if(name==='cat'&&y>=6&&y<=7&&c==='x'&&x>=3&&x<=12){
      paint('base','w',x,y);paint('eyes',c,x,y)
    }else if(name==='cat'&&y>=11&&x>=14)paint('tail',c,x,y)
    else if(name==='chest'&&y<6)paint('lid',c,x,y)
    else paint('base',c,x,y)
  }))
  const groups=Object.entries(layers).map(([label,paths])=>'<g class="px-'+label+'">'+Object.entries(paths).map(([c,path])=>'<path d="'+path+'" fill="'+palette[c]+'"/>').join('')+'</g>').join('')
  art[name]='<svg class="px-'+name+'" aria-hidden="true" viewBox="0 0 '+width+' '+rows.length+'" shape-rendering="crispEdges">'+groups+'</svg>'
}
function icon(name,size=24){return '<span class="sprite" style="width:'+size+'px;height:'+size+'px">'+art[name]+'</span>'}
