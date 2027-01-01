import {snapshots} from "../src/lib/snapshot";
import {readdir} from "node:fs/promises";
import {resolve} from "node:path";
import {publicCatalog,catalogMismatches} from "./lib/public-catalog";
import {publicPages} from "./lib/public-pages";
import {readJson} from "./lib/db";
import {launchErrors} from "../supabase/functions/_shared/domain";
import {unsafeExport,privateData,serverSecrets} from './lib/export-safety';
import {launchScope} from "../src/lib/launch-scope";
import {guideOutput} from "./lib/guide-output";
async function files(dir:string):Promise<string[]>{const out:string[]=[];for(const item of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,item.name);out.push(...(item.isDirectory()?await files(p):[p]));}return out;}
async function main(){
  if(process.env.NEXT_PUBLIC_DATA_MODE!=="live")throw new Error("Production blocked: demo_mode");
  if(launchScope(process.env)==="guide"){
    const evidence=await readJson(process.argv[2]??"scripts/launch-evidence.json");
    const {errors,fixtureCount,publicFileCount}=await guideOutput("out",await files("out"),serverSecrets(process.env),new URL(process.env.NEXT_PUBLIC_SITE_URL??"").origin);
    errors.push(...launchErrors({...evidence,fixtureCount,publicFileCount},"thaimora","guide"));
    if(errors.length){console.error(JSON.stringify({status:"blocked",errors:[...new Set(errors)]},null,2));process.exitCode=1;}
    else console.log(JSON.stringify({status:"passed",scope:"guide",publicFiles:publicFileCount}));
    return;
  }
  snapshots();
  const site="thaimora" as "thaimora"|"taotide",e=await readJson(process.argv[2]??"scripts/launch-evidence.json");
  const current=await publicCatalog("production");
  const {properties:catalog,pois}=current;
  const demos=await publicPages("pois?published=eq.true&rights_status=eq.approved&demo=eq.true&select=id");
  const output=await files("out");
  const evidence={...e,fixtureCount:demos.length,approvedPropertyCount:site==="thaimora"?catalog.length:0,approvedHotelCount:site==="taotide"?catalog.length:0,approvedPoiCount:pois.length,publicFileCount:output.length};
  const errors=launchErrors(evidence,site);
  const {readFile}=await import("node:fs/promises");
  const secrets=serverSecrets(process.env);
  const snapshot=process.env.THAIMORA_SNAPSHOT_PATH;
  const reviewed=snapshot && await readJson(snapshot);
  if(!reviewed||privateData(reviewed))errors.push("private_or_missing_snapshot");
  else for(const key of catalogMismatches(reviewed,current))errors.push("catalog_mismatch:"+key);
  for(const file of output.filter(f=>/\.(json|html|js|txt)$/.test(f))){
    const data=await readFile(file,"utf8");
    if(unsafeExport(file,data,secrets) || (/\.(html|txt|json)$/.test(file) && data.includes("10000000-0000-4000-8000-")))errors.push("private_export:"+file);
  }
  if(errors.length){console.error(JSON.stringify({status:"blocked",errors:[...new Set(errors)]},null,2));process.exitCode=1;}
  else console.log(JSON.stringify({status:"passed",publicFiles:output.length,catalog:catalog.length,pois:pois.length}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
