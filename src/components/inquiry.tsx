"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useSettings } from "./context";
import { api, liveMode } from "@/lib/api";
import { inquirySchema, type PublicProperty } from "@/lib/property";
import { recipient } from "@/lib/recipient";
import { z } from "zod";
const assignment = z.object({kind:z.enum(["owner","broker"]),revision:z.uuid()});
type Assignment = z.infer<typeof assignment>;

export function InquiryStatus({property:p}:{property:PublicProperty}) {
  const { tr, locale } = useSettings();
  const [target,setTarget] = useState<Assignment|null>(null);
  useEffect(()=>{
    if(!liveMode || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || p.status!=="available" ||
      !z.uuid().safeParse(p.id).success || p.id.startsWith("10000000-0000-4000-8000-"))return;
    const controller=new AbortController();
    api<unknown>(`/v1/properties/${p.id}/recipient`,{signal:controller.signal,cache:"no-store"})
      .then(value=>{if(!controller.signal.aborted)setTarget(assignment.safeParse(value).data??null);})
      .catch(()=>{if(!controller.signal.aborted)setTarget(null);});
    return ()=>controller.abort();
  },[p.id,p.status]);
  const label=target && recipient(target.kind,locale==="th");
  if(liveMode && target && label && p.status==="available")
    return <InquiryButton property={p} target={target} label={label} />;
  return <p className="notice">{liveMode
    ? tr("Inquiries are closed until we verify the recipient.", "ปิดรับคำถามระหว่างตรวจสอบผู้รับข้อมูล")
    : tr("Inquiries are disabled for sample listings.", "ประกาศตัวอย่างไม่เปิดรับคำถาม")}</p>;
}

function InquiryButton({property:p,target,label}:{property:PublicProperty;target:Assignment;label:string}) {
  const { locale, tr } = useSettings();
  const dialog = useRef<HTMLDialogElement>(null);
  const widget = useRef<HTMLDivElement>(null);
  const key = useRef("");
  const [open,setOpen] = useState(false);
  const [ready,setReady] = useState(false);
  const [widgetGeneration,setWidgetGeneration] = useState(0);
  const [token,setToken] = useState("");
  const [busy,setBusy] = useState(false);
  const [result,setResult] = useState("");
  const [error,setError] = useState("");
  useEffect(()=>{
    if(!ready || !open || !widget.current || result)return;
    const {turnstile} = window as unknown as {turnstile?: {
      render:(container:HTMLElement,options:Record<string,unknown>)=>string;
      remove:(id:string)=>void;
    }};
    if(!turnstile)return;
    let active=true;
    const id=turnstile.render(widget.current,{
      sitekey:process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,action:"inquiry",
      callback:(value:string)=>{if(active)setToken(value);},
      "expired-callback":()=>{if(active)setToken("");},
      "error-callback":()=>{if(active)setToken("");},
    });
    return ()=>{ active=false;turnstile.remove(id); };
  },[open,ready,widgetGeneration,result]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy)return;
    const values=Object.fromEntries(new FormData(event.currentTarget));
    const parsed=inquirySchema.safeParse({...values,propertyId:p.id,consent:values.consent==="on"});
    if(!parsed.success){
      setError(tr("Check your details and consent.", "กรุณาตรวจสอบข้อมูลและความยินยอม"));
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (values.consentToShare !== "on" || !token) {
        setError(tr("Complete the security check and both consent boxes.", "กรุณาตรวจสอบความปลอดภัยและยินยอมทั้งสองข้อ"));
        return;
      }
      const r = await api<{contactStatus:string}>("/v1/inquiries", {
        method: "POST",
        headers: { "Idempotency-Key": key.current },
        body: JSON.stringify({ ...parsed.data, ...target, consentToShare:true, turnstileToken:token }),
      });
      setResult(r.contactStatus==="queued"
        ? tr(`Recorded and queued for the ${label}.`,`บันทึกแล้ว รอส่งถึง${label}`)
        : r.contactStatus==="sent"
          ? tr(`Sent to the ${label}.`,`ส่งถึง${label}แล้ว`)
          : r.contactStatus==="failed"
            ? tr(`Recorded. Delivery to the ${label} failed.`,`บันทึกแล้ว ส่งถึง${label}ไม่สำเร็จ`)
            : tr("Recorded. Delivery is unconfirmed.","บันทึกแล้ว ยังไม่ยืนยันการส่ง"));
    } catch (e) {
      if (e instanceof Error && e.name==="recipient_changed") {
        setResult(tr("The recipient changed. Reload and review the new recipient before consenting again.","ผู้รับเปลี่ยนแล้ว กรุณาโหลดหน้าใหม่และตรวจสอบผู้รับก่อนยินยอมอีกครั้ง"));
        return;
      }
      setToken("");
      setWidgetGeneration(generation=>generation+1);
      setError(tr("Could not confirm submission. Retry here with the same details.","ยังยืนยันการบันทึกไม่ได้ กรุณาลองอีกครั้งด้วยข้อมูลเดิม"));
    } finally {
      setBusy(false);
    }
  }
  function show() {
    if(!key.current)key.current=crypto.randomUUID();
    setOpen(true);
    setToken("");
    dialog.current?.showModal();
  }
  const title=tr(`Contact the ${label}`,`ติดต่อ${label}`);
  return (
    <>
      <button className="button inquiry-trigger" onClick={show}>{title}</button>
      <dialog ref={dialog} className="inquiry-dialog" aria-label={title}
        onCancel={event=>{if(busy)event.preventDefault();}} onClose={()=>setOpen(false)}>
        <div className="dialog-heading">
          <h2>{title}</h2>
          <button className="button secondary" disabled={busy} onClick={()=>dialog.current?.close()}>{tr("Close","ปิด")}</button>
        </div>
        <p>{p.title[locale]}</p>
        {result ? <p role="status" className="notice">{result}</p> : open && (
          <form onSubmit={submit}>
            <label>{tr("Full name","ชื่อและนามสกุล")}<input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label>
            <label>{tr("Email","อีเมล")}<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
            <label>{tr("Country of residence","ประเทศที่พำนัก")}<input name="country" autoComplete="country-name" required minLength={2} maxLength={80}/></label>
            <label>{tr("Your message","ข้อความ")}<textarea name="message" required minLength={10} maxLength={3000} rows={4}/></label>
            <label className="checkbox-label"><input type="checkbox" name="consent" required/>
              {tr("I agree to use of my details to respond to this inquiry.","ฉันยินยอมให้ใช้ข้อมูลเพื่อตอบคำถามนี้")}
              <a href={locale==="th"?"/th/privacy/":"/privacy/"}>{tr("Privacy notice","ประกาศความเป็นส่วนตัว")}</a>
            </label>
            <label className="checkbox-label"><input type="checkbox" name="consentToShare" required/>
              {tr(`Share my name, email, country and message with this listing’s ${label} so they can respond.`,`ฉันยินยอมให้ส่งชื่อ อีเมล ประเทศ และข้อความแก่${label}ของประกาศนี้เพื่อติดต่อกลับ`)}
            </label>
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={()=>setReady(true)}
              onError={()=>setError(tr("Security check unavailable.","ระบบตรวจสอบความปลอดภัยไม่พร้อมใช้งาน"))}/>
            <div ref={widget}/>
            {error && <p role="alert" className="notice error">{error}</p>}
            <button className="button wide" disabled={busy||!token}>{tr("Send inquiry","ส่งคำถาม")}</button>
          </form>
        )}
      </dialog>
    </>
  );
}
