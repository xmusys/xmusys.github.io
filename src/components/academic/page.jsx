import * as React from 'react';
import {graphql} from 'gatsby';
import '../../../site-refresh/assets/js/academic.js';

// 使用 Gatsby 的真实静态路由与 Head API，正文由原 JSON/MDX 的构建适配层生成。
// 中英文使用同一模板；语言切换对应当前栏目、成员或新闻。
export default function AcademicPage({pageContext}) {
 const root=React.useRef(null);
 React.useEffect(()=>{
  return window.iSysWebsite.mount(root.current,pageContext.language);
 },[pageContext.academicPath,pageContext.language,pageContext.body]);
 return <div key={pageContext.academicPath} ref={root} className="academic-site" data-language={pageContext.language} dangerouslySetInnerHTML={{__html:pageContext.body}}/>;
}

export const query=graphql`query AcademicRefreshPage { site { siteMetadata { siteUrl } } }`;

export function Head({pageContext,data}) {
 return <>
  <html lang={pageContext.language==='en'?'en':'zh-CN'}/>
  <title>{pageContext.title}</title>
  <meta name="description" content={pageContext.description}/>
  <meta name="google-site-verification" content="WKKkeJIj7At4UrPqbZ4CsSTC_VcMKw0EhGjzko4gI9s"/>
  <link rel="canonical" href={(data.site.siteMetadata.siteUrl||'https://xmusys.github.io').replace(/\/$/,'')+(pageContext.canonical||pageContext.academicPath)}/>
  {['zh','en'].map(language=><link key={language} rel="alternate" hrefLang={language==='zh'?'zh-CN':'en'} href={'https://xmusys.github.io'+pageContext.alternates[language]}/>)}
  <link rel="icon" href="/academic/assets/images/favicon.svg" type="image/svg+xml"/>
  <link rel="preload" href="/academic/assets/fonts/noto-sans-sc-academic.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
  <link rel="stylesheet" href="/academic/assets/css/academic.css"/>
  <link rel="stylesheet" href="/academic/assets/css/visual-refresh.css"/>
  <link rel="stylesheet" href="/academic/assets/css/typography.css"/>
  {pageContext.original==='index.html'&&<link rel="stylesheet" href="/academic/assets/css/homepage.css"/>}
 </>;
}
