// 共享模板的界面文字；科研内容继续从原中英文 JSON/MDX 读取。
export const navigation = [
 ['index','首页','Home'],['team','科研团队','Team'],['research','研究方向','Research'],['publications','论文成果','Publications'],
 ['repository','开源仓库','Repository'],['news','新闻资讯','News'],['join','招生/招聘','Recruit'],['resources','学术资源','Resources'],
 ['alumni','毕业生风采','Alumni'],['life','实验室生活','Life']
];

const messages = {
 '厦门大学 iSys 实验室，研究智能存储、新兴存储器件、纠删码、KV 存储与大模型系统。':'iSys Laboratory at Xiamen University. Research in intelligent storage, emerging memory, erasure coding, key-value stores and LLM systems.',
 '研究主题示意：新兴存储器件、纠删码数据保护与存储系统':'Research overview: emerging memory, erasure-coded data protection and storage systems',
 'iSys 实验室位于厦门大学翔安校区。这里展示校园中的学习与科研环境。':'The iSys Laboratory is based at the Xiang’an campus of Xiamen University. Explore our campus and research environment.',
 '按年份浏览会议论文与期刊论文，可通过关键词、年份或论文类型查找。部分论文全文可能需要学校图书馆权限。':'Browse conference and journal papers by year. Search by title, author or venue, or filter by publication type. Some full texts may require institutional access.',
 '期刊论文与会议论文分别列出，各类内部按年份排列。可按题名、作者、年份或类型筛选；部分全文可能需要学校图书馆权限。':'Journal and conference papers are listed separately, with years in descending order within each category. Search by title or author, or filter by year and type. Some full texts may require institutional access.',
 '论文分类':'Publication categories',
 '点击姓名可查看个人简介、教育经历与相关论文。':'Select a name to view a biography, education and related publications.',
 '按毕业或离组年份浏览校友信息，包括学位或身份，以及毕业后的首份工作。':'Alumni are listed by graduation or departure year, with their degree or role and first position after leaving the group.',
 '按年份查看毕业生与离组成员记录。':'Meet our alumni by graduation or departure year.',
 '团队也开展键值（KV）存储系统与大模型系统研究，相关成果可在论文栏目中查看。':'We also study key-value storage and LLM systems. Related work is listed under Publications.',
 '招生名额与申请安排以学院通知和导师回复为准。':'For current openings and application arrangements, please refer to the school’s announcements and contact the supervisor.',
 '这里汇集实验室公开的代码、数据集和系统工具。':'Public code, datasets and system tools from the group.',
 '这里汇集系统、存储与相关研究的学术资源。':'Resources for research in computer systems, storage and related areas.',
 '代码、数据集或系统工具发布后，将在这里提供访问链接。':'Links to code, datasets and system tools will appear here when released.',
 '学术工具与参考资料整理完成后，将在这里与大家分享。':'Research tools and reading resources will be shared here.',
 '暂无公开全文链接，可尝试搜索论文题名。':'A public full-text link is not available. Try searching by title.',
 '没有找到匹配的记录。可调整关键词或筛选条件。':'No matching entries. Try another keyword or filter.',
 '了解各方向的研究内容与代表性工作，请查看':'Explore our research topics and representative work under ',
 '，了解团队的研究和学术交流。':', for research updates and academic activities.',
 '，与沈志荣教授交流研究兴趣和合作意向。':' to discuss research interests and collaboration with Prof. Zhirong Shen.',
 '欢迎查看':'Please visit ', '成员介绍、':' profiles, ', '也可先浏览':'You can also explore ', '毕业或离组成员请见':'For former members, see ',
 '沈志荣教授介绍':'About Prof. Zhirong Shen','沈志荣 教授':'Prof. Zhirong Shen','研究主题示意图':'Research overview',
 '查看研究主题原图':'View the research overview','研究内容与相关工作':'Topics and representative work',
 '相关系统研究':'Related systems research','器件与内存架构 · 研究主题示意':'Memory and device architectures · Conceptual overview',
 '纠删码与数据恢复 · 研究主题示意':'Erasure coding and recovery · Conceptual overview','云端增量同步 · 研究主题示意':'Cloud delta sync · Conceptual overview',
 '研究主题示意':'Conceptual overview','研究方向示意图':'Research topic illustration','研究示意图':'Research illustration',
 'PDF 全文':'PDF','出版页面 / DOI':'Publisher / DOI','按题名检索 arXiv':'Search arXiv by title',
 '全文暂未公开。':'Full text is not publicly available yet.','已录用':'Accepted',
 '该论文暂未提供代表图':'No representative figure is available for this paper','暂无公开配图':'Figure not available',
 '论文代表图':'Representative figure','查看原图':'View full image','中的代表图':' — representative figure',
 '关键词':'Keyword','题名、作者或发表出处':'Title, author or venue','标题或正文':'Title or text',
 '全部年份':'All years','全部类型':'All types','会议论文':'Conference papers','期刊论文':'Journal papers','未注明年份':'Year not specified',
 '全部成员':'All members','成员分类':'Member categories','毕业生与校友':'Alumni','校友年份':'Alumni years',
 '学位 / 身份':'Degree / role','第一份工作':'First position','姓名':'Name','校友记录':'Alumni records',
 '科研助理':'Research assistants','工程技术':'Research engineers','博士后':'Postdoctoral researchers','博士生':'PhD students','硕士生':'Master’s students','教师':'Faculty','教授':'Professor',
 '学生与研究合作':'Students and collaboration','联系方式':'Contact','联系人':'Contact','校内邮箱':'University email','备用邮箱':'Alternative email','地址':'Address',
 '相关内容正在整理':'Resources coming soon','研究与成果':'Research and publications','团队与动态':'People and news',
 '个人简介':'Biography','教育经历':'Education','获奖与荣誉':'Honors and awards','相关论文':'Related publications','相关成员：':'Related members: ',
 '独立个人网站（站外）':'Personal website','继续浏览':'Explore more','新闻列表':'All news','相关内容':'Related content',
 '‹ 返回新闻列表':'‹ Back to news','‹ 返回科研团队':'‹ Back to team',
 '详细介绍':'Learn more','查看全部':'View all','查看论文成果':'View publications','联系导师':'Contact us','浏览':'Browse ',
 '实验室简介':'About iSys','论文选登':'Selected publications','招生与交流':'Join us','招生与联系':'Join us & contact',
 '科研团队':'Team','研究方向':'Research','论文成果':'Publications','开源仓库':'Repository','新闻资讯':'News','招生招聘':'Recruitment','学术资源':'Resources','毕业生风采':'Alumni','实验室生活':'Life','关于我们':'About us','首页':'Home',
 '学术成果':'Publications','团队动态':'Group news','交流活动':'Events','招生通知':'Recruitment',
 'iSys 实验室':'iSys Laboratory','厦门大学校园景色':'Xiamen University campus','厦门大学':'Xiamen University',
 '跳到正文':'Skip to content','菜单':'Menu','主导航':'Main navigation','联系邮箱：':'Email: ','返回顶部':'Back to top',
 '筛选论文':'Filter publications','筛选新闻':'Filter news','筛选':'Filter ','论文':'Publications','新闻':'News','年份':'Year','类型':'Type','查找':'Search','重置':'Reset','代码':'Code',
 ' 年校友记录':' alumni',' 年':'',' 届 · ':' · ',' 和 ':' and ','</a>与<a':'</a> and <a','</a>和<a':'</a> and <a','。':'.','、':', '
};
const escape=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const keys=Object.keys(messages).sort((a,b)=>b.length-a.length);
const pattern=new RegExp(keys.map(escape).join('|'),'g');
export function localizeMarkup(html,language){return language==='en'?html.replace(pattern,key=>messages[key]):html;}
