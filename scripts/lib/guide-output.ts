import {readFile} from "node:fs/promises";
import {relative,resolve} from "node:path";
import {unsafeExport} from "./export-safety";

const pages=["","explore/","guide/","privacy/","terms/"].flatMap(page=>[page,"th/"+page]).map(page=>page+"index.html");
const extra=["404.html","404/index.html","_not-found/index.html"];

// Checks the finished guide export: only guide pages, no sample data, no secrets, headers present, open to search engines.
export async function guideOutput(root:string,files:string[],secrets:string[],site:string){
  const names=files.map(file=>relative(resolve(root),file).replaceAll("\\","/"));
  const errors=[
    ...names.filter(name=>name.endsWith(".html")&&!pages.includes(name)&&!extra.includes(name)).map(name=>"unexpected_page:"+name),
    ...[...pages,"404.html","robots.txt","sitemap.xml"].filter(name=>!names.includes(name)).map(name=>"missing_page:"+name),
  ];
  let fixtureCount=0,headers="";
  for(const [i,name] of names.entries()){
    if(name!=="_headers"&&!/\.(json|html|js|txt|xml)$/.test(name))continue;
    const data=await readFile(files[i],"utf8");
    if(name==="_headers")headers=data;
    // fix-export-locale.mjs hides only the *.pages.dev addresses, in sections of their own.
    if(pages.includes(name)&&/<meta[^>]+noindex/i.test(data)||name==="_headers"&&/noindex/i.test(data.split(/^https:\/\//m)[0])
      ||name==="robots.txt"&&/^Disallow:\s*\/\s*$/im.test(data)||name==="sitemap.xml"&&!data.includes(`<loc>${site}/</loc>`))errors.push("not_searchable:"+name);
    if(unsafeExport(name,data,secrets))errors.push("private_export:"+name);
    // Approved legal wording may use these words; the guide itself may not.
    const wording=name.endsWith(".html")&&!/(^|\/)(privacy|terms)\//.test(name)&&/\b(preview|demo|sample|synthetic)\b|ตัวอย่าง|ข้อมูลจำลอง/i.test(data);
    if(wording||data.includes("10000000-0000-4000-8000-"))fixtureCount++;
  }
  if(!headers.includes("Content-Security-Policy:"))errors.push("missing_security_headers");
  return {errors,fixtureCount,publicFileCount:files.length};
}
