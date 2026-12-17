import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {refreshRoot} from './legacy-content.mjs';

const labels={
 'iSys 研究主题：存储器件、纠删码与系统架构概念图':'iSys research: devices, erasure coding and systems',
 '原创研究主题概念图。颜色区分数据、处理与冗余，不表示实验数值。':'Conceptual research illustration. Colors distinguish data, processing and redundancy; no experimental values are shown.',
 '云存储：本地文件仅传输变化的数据块到云端副本':'Cloud storage: transfer only changed blocks to the cloud replica',
 '纠删码：数据与校验块编码，以及缺失块修复流程':'Erasure coding: data and parity encoding, and recovery of missing blocks',
 '内存演进：处理器、器件与远端资源池':'Emerging memory: processors, devices and remote resource pools',
 '研究主题':'Research overview','存储器件':'Memory devices','数据可靠性':'Reliability','存储系统':'Storage systems',
 '内存与存储架构':'Memory architectures','持久内存 · 闪存':'PMem · Flash','高带宽与分离式内存':'HBM · Disaggregated memory',
 '编码与数据保护':'Data protection','冗余转换 · 故障预测':'Transitions · Prediction','快速修复 · 高效访问':'Recovery · Access',
 '系统':'System','系统设计与优化':'Systems optimization','云存储 · 键值存储':'Cloud · Key-value stores','大模型系统':'LLM systems',
 '可靠性 / 访问效率 / 系统性能':'Reliability / Access efficiency / System performance',
 '云存储与增量同步':'Cloud delta sync','本地文件':'Local file','云端副本':'Cloud replica','版本 B':'Version B','版本 A':'Version A',
 '识别变化数据':'Detect changes','只传输变化部分':'Transfer changed blocks','同步确认 / 版本状态':'Sync acknowledgment / Version status','未变化数据':'Unchanged','变化数据':'Changed',
 '纠删码与数据恢复':'Erasure coding and recovery','① 数据编码':'1. Data encoding','数据':'Data','编码':'Encode','数据块':'Data blocks','校验块':'Parity blocks',
 '② 故障修复':'2. Failure recovery','解码修复':'Decode','存活的数据块与校验块':'Available data and parity','恢复缺失数据':'Recovered block',
 '内存演进':'Emerging memory','处理器':'Processor','持久内存':'PMem','高带宽内存':'HBM','3D 闪存':'3D flash',
 '分离式内存':'Disaggregated memory','远端资源池':'Remote pool','网络互连':'Network','器件容错':'Fault tolerance','读写干扰':'Read/write interference','访问性能':'Access performance'
};

export async function writeEnglishFigures(assetRoot){
 const destination=path.join(assetRoot,'images/research/en');await mkdir(destination,{recursive:true});
 for(const file of ['research-overview.svg','research/memory.svg','research/erasure.svg','research/cloud.svg']){
  let svg=await readFile(path.join(refreshRoot,'assets/images',file),'utf8');
  svg=svg.replace(/>([^<>]+)</g,(_,text)=>`>${labels[text]||text}<`);
  svg=svg.replace(/(<text\b[^>]*font-size=")(\d+(?:\.\d+)?)("[^>]*>)([^<]+)(<\/text>)/g,(_,start,size,attrs,text,end)=>{
   // 英文短语较长时按原图中该标签的宽度收敛，保留图形坐标。
   const zh=Object.keys(labels).find(key=>labels[key]===text);
   const factor=zh?Math.min(1,(zh.length*1.1+2)/(text.length*.56)):1;
   return start+Math.max(12,Math.round(Number(size)*factor))+attrs+text+end;
  });
  await writeFile(path.join(destination,path.basename(file)),svg);
 }
}
