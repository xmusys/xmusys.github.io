"""重建研究主题技术插图；仅为概念说明，不绘制实验结果。"""
from pathlib import Path
from html import escape
import sys

sys.stdout.reconfigure(encoding='utf-8')
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'assets/images/research'
OUT.mkdir(parents=True,exist_ok=True)

INK='#152c43'
BLUE='#1764b0'
TEAL='#087e82'
ORANGE='#d77818'
RED='#ba4039'
GRAY='#536577'
LINE='#a5b4c1'
PALE='#e9f1f9'

def text(x,y,value,size=24,color=INK,weight=400,anchor='middle',family=None):
    font=f' font-family="{family}"' if family else ''
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{color}"{font}>{escape(value)}</text>'

def rect(x,y,w,h,fill='white',stroke=INK,r=0,width=2):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>'

def line(d,color=INK,width=2.5,dash='',arrow=False):
    extra=f' stroke-dasharray="{dash}"' if dash else ''
    if arrow:extra+=f' marker-end="url(#{ {INK:"ink",BLUE:"blue",TEAL:"teal",ORANGE:"orange",RED:"red"}.get(color,"ink") })"'
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="miter"{extra}/>'

def dot(x,y,r=4,color=INK):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/>'

def chip(x,y,w=120,h=104,label='CPU'):
    b=rect(x,y,w,h,INK,INK,3)+rect(x+12,y+12,w-24,h-24,BLUE,'white',0,1.5)
    for off in range(15,int(w)-4,15):
        b+=line(f'M{x+off} {y-11}v11M{x+off} {y+h}v11',INK,3)
    for off in range(16,int(h)-4,15):
        b+=line(f'M{x-11} {y+off}h11M{x+w} {y+off}h11',INK,3)
    return b+text(x+w/2,y+h/2+8,label,25,'white',700)

def memory_board(x,y,label,color=BLUE):
    b=rect(x,y,242,61,color,color,2)
    for off in [12,53,94]:
        b+=rect(x+off,y+12,29,29,INK,'white',1,1)
        b+=line(f'M{x+off+6} {y+18}h17M{x+off+6} {y+24}h17M{x+off+6} {y+30}h17','#7ea7c9',1)
    for off in range(12,230,12):b+=rect(x+off,y+52,7,12,ORANGE,'none')
    return b+text(x+181,y+35,label,20,'white',600)

def server(x,y,w=150,h=174):
    b=rect(x,y,w,h,'white',INK,2)+rect(x+8,y+8,w-16,h-16,'#f4f6f8','none')
    for yy in [y+18,y+65,y+112]:
        b+=rect(x+15,yy,w-30,34,INK,INK,1)+dot(x+w-27,yy+17,3,TEAL)
        b+=line(f'M{x+25} {yy+11}h{w-70}M{x+25} {yy+21}h{w-70}','#a5bbcb',2)
    return b

def svg(title,body,w=880,h=500):
    markers=''.join(f'<marker id="{name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="{color}"/></marker>' for name,color in [('ink',INK),('blue',BLUE),('teal',TEAL),('orange',ORANGE),('red',RED)])
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-labelledby="title desc">
<title id="title">{escape(title)}</title><desc id="desc">原创研究主题概念图。颜色区分数据、处理与冗余，不表示实验数值。</desc>
<defs>{markers}<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2 2L2-2M0 8L8 0M6 10L10 6" stroke="#c7d0d8" stroke-width="1.4"/></pattern></defs>
<rect width="{w}" height="{h}" fill="white"/>
<g font-family="'Microsoft YaHei','PingFang SC',sans-serif">{body}</g></svg>'''

def heading(title,english):
    return line('M35 58H845',INK,1.2)+text(35,39,title,26,INK,700,'start')+text(845,37,english,14,GRAY,500,'end',"Arial,sans-serif")

def memory():
    b=heading('内存演进','MEMORY & STORAGE')
    # Three memory technologies share a bus; remote memory is separated by an explicit fabric.
    b+=chip(58,194,126,114)+text(121,354,'处理器',23,INK,600)
    b+=line('M196 251H267',BLUE,3.5)+line('M267 141V359',BLUE,3.5)
    for y,label,c in [(107,'持久内存',BLUE),(216,'高带宽内存',TEAL),(325,'3D 闪存',ORANGE)]:
        b+=line(f'M267 {y+30}H322',BLUE,3.5,arrow=True)
        b+=memory_board(330,y,label,c)
    b+=text(447,428,'存储器件',22,INK,600)
    b+=line('M601 91V410',LINE,1.4,'6 5')
    b+=server(661,172,158,182)+text(740,395,'分离式内存',22,INK,600)
    b+=text(740,143,'远端资源池',18,GRAY)
    b+=line('M267 141V88H630V247H650',TEAL,3,arrow=True)+text(521,80,'网络互连',17,TEAL,500)
    b+=line('M35 451H845',INK,1.2)+text(35,481,'器件容错',20,BLUE,600,'start')+text(440,481,'读写干扰',20,TEAL,600)+text(845,481,'访问性能',20,ORANGE,600,'end')
    return svg('内存演进：处理器、器件与远端资源池',b)

def data_block(x,y,label,color=BLUE,failed=False,w=76,h=65):
    b=rect(x,y,w,h,'url(#hatch)' if failed else color,RED if failed else color,1,2)
    if failed:
        b+=line(f'M{x+15} {y+13}l{w-30} {h-26}M{x+w-15} {y+13}l-{w-30} {h-26}',RED,2.5)
        b+=text(x+w/2,y+h+26,label,18,RED,600)
    else:b+=text(x+w/2,y+h/2+8,label,23,'white',600,family='Arial,sans-serif')
    return b

def erasure():
    b=heading('纠删码与数据恢复','ERASURE CODING')
    b+=text(52,106,'① 数据编码',21,INK,700,'start')
    b+=rect(52,137,108,82,BLUE,BLUE)+text(106,186,'数据',23,'white',600)
    b+=line('M163 177H217',INK,2.5,arrow=True)
    b+=rect(232,137,108,82,TEAL,TEAL)+text(286,186,'编码',23,'white',600)
    b+=line('M343 177H398',INK,2.5,arrow=True)
    for i,name in enumerate(['D1','D2','D3','P1','P2']):
        b+=data_block(420+i*83,145,name,BLUE if i<3 else ORANGE,w=65,h=65)
    b+=text(521,241,'数据块',18,BLUE,600)+text(752,241,'校验块',18,ORANGE,600)
    b+=line('M35 270H845',LINE,1)
    b+=text(52,313,'② 故障修复',21,INK,700,'start')
    for i,name in enumerate(['D1','D2','D3','P1','P2']):
        b+=data_block(52+i*78,343,name,BLUE if i<3 else ORANGE,failed=i==1,w=62,h=59)
    b+=line('M432 373H488',INK,2.5,arrow=True)
    b+=rect(502,334,127,80,TEAL,TEAL)+text(565,382,'解码修复',21,'white',600)
    b+=line('M633 373H693',INK,2.5,arrow=True)+data_block(711,343,'D2',BLUE,w=91,h=59)
    b+=text(255,454,'存活的数据块与校验块',18,GRAY)+text(757,454,'恢复缺失数据',18,BLUE,600)
    return svg('纠删码：数据与校验块编码，以及缺失块修复流程',b)

def file_version(x,y,changed=(),new=False):
    b=rect(x,y,187,197,'white',INK,2)
    b+=rect(x,y,187,34,INK,INK)+text(x+93,y+24,'版本 B' if new else '版本 A',18,'white',600)
    for i,name in enumerate(['A','B','C','D']):
        yy=y+49+i*35;c=ORANGE if i in changed else BLUE
        b+=rect(x+16,yy,35,24,c,'none',0)+text(x+33,yy+18,name,17,'white',600,family='Arial,sans-serif')
        b+=line(f'M{x+66} {yy+6}h101M{x+66} {yy+18}h76',c if i in changed else LINE,3)
    return b

def cloud():
    b=heading('云存储与增量同步','CLOUD STORAGE')
    b+=text(148,121,'本地文件',23,INK,600)+text(735,121,'云端副本',23,INK,600)
    b+=file_version(54,146,(1,3),True)+file_version(642,146,(),False)
    b+=text(441,166,'识别变化数据',22,INK,600)
    b+=rect(293,192,296,84,'#f7f9fb',LINE,0,1.4)
    for i,c in enumerate([BLUE,ORANGE,BLUE,ORANGE]):
        x=310+i*69
        b+=rect(x,212,54,42,c if i in [1,3] else 'url(#hatch)',c if i in [1,3] else LINE,0,1.4)
        if i in [1,3]:b+=text(x+27,240,['A','B','C','D'][i],21,'white',600,family='Arial,sans-serif')
    b+=line('M242 234H285',TEAL,2.8,arrow=True)+line('M592 234H633',TEAL,2.8,arrow=True)
    b+=text(441,311,'只传输变化部分',21,ORANGE,600)
    b+=line('M642 385H242',TEAL,2.5,arrow=True)+text(441,420,'同步确认 / 版本状态',19,TEAL,600)
    b+=line('M35 451H845',INK,1.2)+rect(52,470,16,16,BLUE,'none')+text(81,484,'未变化数据',17,GRAY,400,'start')+rect(302,470,16,16,ORANGE,'none')+text(331,484,'变化数据',17,GRAY,400,'start')
    return svg('云存储：本地文件仅传输变化的数据块到云端副本',b)

def overview():
    # A compact technical plate, rather than three tinted UI cards.
    b=text(35,52,'研究主题',29,INK,700,'start')+text(925,48,'iSys RESEARCH',17,GRAY,500,'end',"Arial,sans-serif")
    b+=line('M35 75H925',INK,2)
    for x in [335,635]:b+=line(f'M{x} 112V462',LINE,1.1)
    b+=text(183,123,'存储器件',25,BLUE,700)+text(484,123,'数据可靠性',25,TEAL,700)+text(785,123,'存储系统',25,ORANGE,700)
    # Stacked 3D memory dies with an explicit vertical interconnect.
    for i in [3,2,1,0]:
        y=212+i*23
        b+=f'<path d="M84 {y}L146 {y-36}L282 {y-3}L219 {y+34}z" fill="{[BLUE,"#3c81bd","#6b9fc7","#aac9df"][i]}" stroke="{INK}" stroke-width="2"/>'
        b+=f'<path d="M84 {y}v12l135 34 63-37v-12l-63 37z" fill="{INK}" stroke="{INK}" stroke-width="1.5"/>'
    for x,y in [(140,212),(176,221),(212,229)]:b+=line(f'M{x} {y}v94',ORANGE,3,'5 4')
    b+=text(183,369,'内存与存储架构',20,INK,600)+text(183,405,'持久内存 · 闪存',18,GRAY)+text(183,437,'高带宽与分离式内存',18,GRAY)
    # Erasure-coded stripe, with parity visually distinct.
    for row in range(3):
        for col in range(5):
            x=372+col*43;y=203+row*38;c=BLUE if col<3 else ORANGE
            b+=rect(x,y,34,29,c,'none',0)
    b+=text(438,190,'DATA',14,BLUE,600,family='Arial,sans-serif')+text(545,190,'PARITY',14,ORANGE,600,family='Arial,sans-serif')
    b+=line('M381 332H576',TEAL,3,arrow=True)
    b+=text(484,369,'编码与数据保护',20,INK,600)+text(484,405,'冗余转换 · 故障预测',18,GRAY)+text(484,437,'快速修复 · 高效访问',18,GRAY)
    # Storage nodes and a real connection topology.
    b+=rect(742,179,94,32,TEAL,TEAL)+text(789,202,'系统',18,'white',600)
    b+=line('M789 212V234M693 254V235H880V254M789 235V254',INK,2)
    for x in [666,762,858]:
        b+=rect(x,256,55,74,INK,INK,1)
        for y in [267,285,303]:b+=line(f'M{x+8} {y}h28','#8db7d4',2.5)+dot(x+43,y,2,ORANGE)
    b+=text(785,369,'系统设计与优化',20,INK,600)+text(785,405,'云存储 · 键值存储',18,GRAY)+text(785,437,'大模型系统',18,GRAY)
    b+=line('M35 489H925',INK,1.4)+text(480,535,'可靠性 / 访问效率 / 系统性能',23,INK,600)
    return svg('iSys 研究主题：存储器件、纠删码与系统架构概念图',b,960,590)

for name,body in [('memory.svg',memory()),('erasure.svg',erasure()),('cloud.svg',cloud())]:
    (OUT/name).write_text(body,encoding='utf-8')
(ROOT/'assets/images/research-overview.svg').write_text(overview(),encoding='utf-8')
print('已重建 4 张高对比度研究技术图：白底、实色、器件与数据流程。')
