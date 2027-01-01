// Checks the client's listing spreadsheet and writes a CSV for the staff import screen. It publishes nothing.
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {exportCSV,parseCSV,parseImportRows} from "../src/lib/import";
import {zones} from "../src/lib/zones";
import {importRows} from "../supabase/functions/_shared/domain";

const columns=["slug","title_en","title_th","description_en","description_th","transaction","type","price_thb","area_m2","beds","baths",
  "ownership","furnishing","lat","lng","zone","province","source_url","license","rights_evidence","ownership_evidence_url",
  "image_url","image_source_url","image_license","image_rights_evidence_url","image_credit"];
// The client has no right to reuse photos from these sites.
const copiedPhoto=/(^|\.)(fazwaz\.[a-z.]+|ddproperty\.com|pgimgs\.com|hipflat\.[a-z.]+|dotproperty\.[a-z.]+|google\.[a-z.]+|googleusercontent\.com|gstatic\.com|ggpht\.com)$/;
const sheetNames:Record<string,string>={"title.en":"title_en","title.th":"title_th","description.en":"description_en","description.th":"description_th",
  priceTHB:"price_thb",areaM2:"area_m2",landAreaM2:"land_area_m2",builtYear:"built_year","location.lat":"lat","location.lng":"lng",updatedAt:"updated_at",expiresAt:"expires_at"};

const strict:Record<string,string>={
  invalid_enum:"transaction, type, ownership หรือ furnishing ใช้ค่าที่ไม่รองรับ",
  invalid_numeric_or_image:"price_thb และ area_m2 ต้องมากกว่า 0 และ image_url ต้องขึ้นต้นด้วย https://",
  invalid_integer:"beds, baths, floor หรือ built_year อยู่นอกช่วงที่รับได้ ปีที่สร้างต้องเป็น ค.ศ.",
  invalid_text:"มีช่องที่ว่างหรือยาวเกิน 2000 ตัวอักษร",
};

function decodeSheet(bytes:Uint8Array):string{
  if((bytes[0]===0xff&&bytes[1]===0xfe)||(bytes[0]===0x50&&bytes[1]===0x4b))throw new Error("ไฟล์นี้ไม่ใช่ CSV เปิดไฟล์ใน Excel แล้วเลือก Save As เป็น CSV UTF-8");
  try{return new TextDecoder("utf-8",{fatal:true}).decode(bytes);}
  // Excel's plain "CSV" on a Thai computer.
  catch{return new TextDecoder("windows-874").decode(bytes);}
}

function readable(message:string):string{
  try{return JSON.parse(message).map((issue:{path:string[];message:string})=>{const path=issue.path.join(".");return `${sheetNames[path]??path} ${issue.message}`;}).join(" · ");}
  catch{return message;}
}

export function listingSheet(csv:string){
  const sheet=parseCSV(csv,true).map((row,i)=>({number:i+1,cells:row.map(cell=>cell.trim())})).filter(row=>row.cells.some(Boolean));
  const cells=sheet.map(row=>row.cells),names=cells[0]??[];
  const missing=columns.filter(name=>!names.includes(name));
  if(missing.length)throw new Error("ไม่พบคอลัมน์: "+missing.join(", "));
  const parsed=parseImportRows(cells,{live:true});
  const errors=parsed.errors.map(error=>({row:error.row,text:readable(error.message)}));
  // The staff import is stricter than the browser parser.
  for(const error of importRows(cells).errors)
    if(!errors.some(known=>known.row===error.row_number))errors.push({row:error.row_number,text:"ระบบนำเข้าไม่รับแถวนี้: "+(strict[error.message]??error.message)});
  const seen=new Set<string>();
  parsed.items.forEach((item,i)=>{
    const wrong=(text:string)=>errors.push({row:parsed.rowNumbers[i],text});
    if(seen.has(item.slug))wrong("slug ซ้ำกับแถวอื่น");
    seen.add(item.slug);
    if(item.province!=="Phuket")wrong("province ต้องเป็น Phuket");
    if(!zones.some(zone=>zone.en===item.zone))wrong("zone ต้องเป็นหนึ่งใน "+zones.map(zone=>zone.en).join(", "));
    const {lat,lng}=item.location;
    if(lat<7.7||lat>8.2||lng<98.2||lng>98.5)wrong("lat, lng อยู่นอกภูเก็ต");
    if(!item.images[0]?.credit)wrong("image_credit ยังว่าง");
    for(const image of item.images)for(const [name,url] of [["image_url",image.url],["image_source_url",image.sourceUrl]])
      if(!url||!URL.canParse(url)||new URL(url).protocol!=="https:"||copiedPhoto.test(new URL(url).hostname))
        wrong(name+" ต้องเป็นลิงก์ https ของรูปที่เจ้าของอนุญาต ห้ามคัดลอกจากเว็บประกาศหรือ Google");
  });
  const slug=(row:number)=>cells[row-1]?.[names.indexOf("slug")]??"";
  return {count:parsed.items.length,csv:exportCSV(parsed.records),
    errors:errors.sort((a,b)=>a.row-b.row).map(error=>`แถว ${sheet[error.row-1]?.number??error.row} ${slug(error.row)}: ${error.text}`)};
}

async function main(){
  const [file,folder="scripts/output"]=process.argv.slice(2);
  if(!file)throw new Error("ใช้คำสั่ง: npm run check:listings -- <ไฟล์.csv> [โฟลเดอร์ผลลัพธ์]");
  const result=listingSheet(decodeSheet(await readFile(file)));
  for(const error of result.errors)console.error("ผิด "+error);
  if(result.errors.length)throw new Error(`พบ ${result.errors.length} จุดที่ต้องแก้ ยังไม่เขียนไฟล์`);
  await mkdir(folder,{recursive:true});
  const output=join(folder,"listings-import.csv");
  await writeFile(output,"\ufeff"+result.csv,"utf8");
  console.log(`ผ่าน ${result.count} รายการ เขียน ${output} แล้ว ยังไม่มีรายการใดเผยแพร่`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
