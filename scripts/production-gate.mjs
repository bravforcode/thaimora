import {listingMode} from "../src/lib/listing-policy.ts";
import {launchScope} from "../src/lib/launch-scope.ts";
import {configurationErrors} from "./production-command.mjs";
import {hostingErrors} from "../supabase/functions/_shared/hosting.ts";
import {readFileSync} from "node:fs";
const live=process.env.NEXT_PUBLIC_DATA_MODE==="live";
if(!live&&!process.argv.includes("--production")){console.log("Explicit preview: production preflight skipped");process.exit(0);}
if(!live){console.error("Production requires NEXT_PUBLIC_DATA_MODE=live");process.exit(1);}
const file=process.argv.slice(2).find(arg=>!arg.startsWith("--"))??"scripts/launch-evidence.json";
let evidence;
try{evidence=JSON.parse(readFileSync(file,"utf8"));}catch{console.error("Production blocked: missing reviewed launch evidence");process.exit(1);}
const requirements=["domainVerified","legalApproved","integrationVerified","uatApproved","rightsApproved","backupRestoreVerified","freeTierConfirmed"];
if("thaimora"==="taotide")requirements.push("providerEntitlementsVerified");
const missing=requirements.filter(k=>evidence[k]!==true);
if(process.env.NEXT_PUBLIC_DATA_MODE!=="live")missing.push("NEXT_PUBLIC_DATA_MODE=live");
// A mistyped scope blocks and keeps every full check.
let scope="full";
try{scope=launchScope(process.env);}catch{missing.push("invalid_launch_scope");}
if(scope==="guide"){
 missing.push(...configurationErrors(process.env),...hostingErrors(evidence));
 if(evidence.hostingProvider!==process.env.HOSTING_PROVIDER)missing.push("hosting_provider_mismatch");
}else{
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)missing.push("server database credentials");
 if(!process.env.NEXT_PUBLIC_API_URL)missing.push("NEXT_PUBLIC_API_URL");
}
try{
 const legal=JSON.parse(readFileSync(process.env.THAIMORA_LEGAL_PATH,"utf8"));
 const incomplete=value=>typeof value!=="string" || value.trim().length<100 ||
   /\{\{|\}\}|\bDRAFT ONLY\b|ฉบับร่าง ห้ามเผยแพร่/iu.test(value);
 if(legal.approved!==true||["privacy","terms"].some(k=>["en","th"].some(l=>incomplete(legal[k]?.[l]))))missing.push("approved_bilingual_legal_copy");
}catch{missing.push("THAIMORA_LEGAL_PATH");}
if(scope==="full")try{
 const snapshot=JSON.parse(readFileSync(process.env.THAIMORA_SNAPSHOT_PATH,"utf8"));
 if(snapshot.testOnly || snapshot.mode!=="production"||!Array.isArray(snapshot.properties)||snapshot.properties.length<500)missing.push("production_property_snapshot");
 if(snapshot.properties.some(p=>listingMode(true,p)!=="published"||!p.images?.length||p.location?.accuracy!=="approximate"||p.location?.radiusMeters<300))missing.push("unsafe_snapshot_coordinates");
}catch{missing.push("THAIMORA_SNAPSHOT_PATH");}
if(missing.length){console.error("Production blocked: "+missing.join(", "));process.exit(1);}
console.log("Production preflight passed; post-build launch-gate.ts is still required.");
