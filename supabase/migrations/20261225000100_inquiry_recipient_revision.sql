begin;

alter table private.property_contact_recipients add column revision uuid not null default gen_random_uuid();
alter table private.inquiry_recipients add column revision uuid;

create function private.rotate_assignment_revision() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 new.revision:=gen_random_uuid();
 return new;
end;$$;
create trigger rotate_assignment_revision before update on private.property_contact_recipients
for each row execute function private.rotate_assignment_revision();

create function private.invalidate_contact_assignments() returns trigger
language plpgsql security definer set search_path=pg_catalog as $$
begin
 update private.property_contact_recipients set revision=gen_random_uuid() where recipient_user_id=new.user_id;
 return new;
end;$$;
revoke all on function private.invalidate_contact_assignments() from public,anon,authenticated,service_role;
create trigger invalidate_contact_assignments after update of email,email_enabled,line_user_id,line_enabled,line_verified_at,consent_version,consent_accepted_at
on private.contact_accounts for each row when (old.* is distinct from new.*)
execute function private.invalidate_contact_assignments();

create function private.inquiry_target(p_property uuid,p_channels text[])
returns table(recipient uuid,kind text,revision uuid,version text,channel text,destination text)
language sql stable security definer set search_path=pg_catalog as $$
 select a.user_id,b.account_kind,r.revision,c.consent_version,d.channel,d.destination
 from private.property_contact_recipients r
 join private.contact_accounts a on a.user_id=r.recipient_user_id
 join private.broker_profiles b on b.user_id=a.user_id and b.approval_status='approved'
 join public.properties p on p.id=r.property_id and p.demo=false and p.status='available'
 join private.contact_config c on c.singleton and c.delivery_enabled and c.consent_version=a.consent_version
 cross join lateral (values
   ('email',a.email,a.email_enabled and public.contact_email_is_current(a.user_id,a.email)),
   ('line',a.line_user_id,a.line_enabled and a.line_verified_at is not null)
 ) d(channel,destination,enabled)
 where r.property_id=p_property and public.property_is_public(p_property)
 and a.consent_accepted_at is not null and d.enabled and d.channel=any(p_channels)
 order by d.channel limit 1;
$$;
revoke all on function private.inquiry_target(uuid,text[]) from public,anon,authenticated,service_role;

create function public.inquiry_recipient_v2(p_property uuid,p_channels text[]) returns jsonb
language sql stable security definer set search_path=pg_catalog as $$
 select jsonb_build_object('kind',kind,'revision',revision) from private.inquiry_target(p_property,p_channels);
$$;

create function public.submit_inquiry_v2(p_property uuid,p_name text,p_email text,p_country text,p_message text,
 p_key text,p_payload text,p_revision uuid,p_kind text,p_consent boolean,p_share boolean,p_channels text[])
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare t record; iid uuid; duplicate boolean:=false; delivery text;
begin
 if p_consent is distinct from true or p_share is distinct from true then raise exception 'Sharing consent required';end if;
 perform 1 from public.properties where id=p_property for share;
 perform 1 from private.property_contact_recipients where property_id=p_property for share;
 select * into t from private.inquiry_target(p_property,p_channels) where revision=p_revision and kind=p_kind;
 if not found then raise exception 'Recipient changed';end if;

 insert into public.inquiries(property_id,name,email,country,message,idempotency_hash,payload_hash)
 values(p_property,p_name,p_email,p_country,p_message,p_key,p_payload)
 on conflict(idempotency_hash) do nothing returning id into iid;
 if iid is null then
  duplicate:=true;
  select i.id into iid from public.inquiries i join private.inquiry_recipients ir on ir.inquiry_id=i.id
   where i.idempotency_hash=p_key and i.payload_hash=p_payload and i.property_id=p_property
    and ir.revision=p_revision and ir.recipient_user_id=t.recipient;
  if not found then raise exception 'Idempotency conflict';end if;
 else
  insert into private.inquiry_recipients(inquiry_id,recipient_user_id,consent_version,revision)
  values(iid,t.recipient,t.version,t.revision);
  insert into private.contact_outbox(inquiry_id,recipient_user_id,channel,recipient_target,payload)
  values(iid,t.recipient,t.channel,t.destination,jsonb_build_object('inquiryId',iid,'propertyId',p_property,
    'name',p_name,'email',p_email,'country',p_country,'message',p_message));
 end if;
 select case when status='sent' then 'sent' when status='canceled' or (status='failed' and attempts>=10) then 'failed'
   else 'queued' end into delivery from private.contact_outbox where inquiry_id=iid;
 return jsonb_build_object('id',iid,'duplicate',duplicate,'contactStatus',coalesce(delivery,'recorded'));
end;$$;

create function public.contact_claim_batch_v2(p_limit integer,p_channels text[]) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare result jsonb;
begin
 if not exists(select 1 from private.contact_config where singleton and delivery_enabled) then return '[]'::jsonb;end if;
 update private.contact_outbox o set status='canceled',last_error='delivery_window_expired',lease_token=null,lease_until=null
 from private.inquiry_recipients ir where ir.inquiry_id=o.inquiry_id and ir.revision is not null
 and (o.status in('pending','failed') or (o.status='sending' and o.lease_until<=now()))
 and (o.created_at<=now()-interval '23 hours' or o.attempts>=10);
 with ready as (
  select o.id from private.contact_outbox o join private.inquiry_recipients ir on ir.inquiry_id=o.inquiry_id
  where ir.revision is not null and o.channel=any(p_channels) and o.attempts<10
  and o.created_at>now()-interval '23 hours'
  and ((o.status in('pending','failed') and o.next_attempt_at<=now()) or (o.status='sending' and o.lease_until<=now()))
  order by o.created_at limit least(greatest(p_limit,0),5) for update of o skip locked
 ),claimed as (
  update private.contact_outbox o set status='sending',attempts=o.attempts+1,lease_token=gen_random_uuid(),lease_until=now()+interval '2 minutes'
  from ready where ready.id=o.id returning o.id,o.lease_token,o.channel
 )
 select coalesce(jsonb_agg(to_jsonb(claimed)),'[]'::jsonb) into result from claimed;
 return result;
end;$$;
revoke all on function public.contact_claim_batch_v2(integer,text[]) from public,anon,authenticated;
grant execute on function public.contact_claim_batch_v2(integer,text[]) to service_role;

create function public.contact_delivery_payload_v2(p_id uuid,p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare result jsonb;
begin
 select o.payload||jsonb_build_object('channel',t.channel,'recipient',t.destination,'revision',t.revision)
 into result from private.contact_outbox o
 join public.inquiries i on i.id=o.inquiry_id
 join private.inquiry_recipients ir on ir.inquiry_id=i.id and ir.recipient_user_id=o.recipient_user_id
 cross join lateral private.inquiry_target(i.property_id,array[o.channel]) t
 where o.id=p_id and o.lease_token=p_token and o.status='sending' and o.lease_until>now()
 and o.created_at>now()-interval '23 hours'
 and ir.revision=t.revision and ir.consent_version=t.version and ir.recipient_user_id=t.recipient
 and o.recipient_target=t.destination;
 if result is null then
  update private.contact_outbox set status='canceled',last_error='recipient_unavailable',lease_token=null,lease_until=null
  where id=p_id and lease_token=p_token and status='sending';
 end if;
 return result;
end;$$;

revoke execute on function public.submit_contact_inquiry(uuid,text,text,text,text,text,text,boolean),
 public.contact_claim_batch(integer,text[]), public.contact_delivery_payload(uuid,uuid) from service_role;
do $$
begin
 if to_regprocedure('public.submit_inquiry(uuid,text,text,text,text,text,text)') is not null then
  revoke execute on function public.submit_inquiry(uuid,text,text,text,text,text,text) from service_role;
 end if;
 if to_regprocedure('public.submit_inquiry(uuid,text,text,text,text,text,text,boolean)') is not null then
  revoke execute on function public.submit_inquiry(uuid,text,text,text,text,text,text,boolean) from service_role;
 end if;
end;$$;
revoke all on function public.inquiry_recipient_v2(uuid,text[]),
 public.submit_inquiry_v2(uuid,text,text,text,text,text,text,uuid,text,boolean,boolean,text[]),
 public.contact_delivery_payload_v2(uuid,uuid) from public,anon,authenticated;
grant execute on function public.inquiry_recipient_v2(uuid,text[]),
 public.submit_inquiry_v2(uuid,text,text,text,text,text,text,uuid,text,boolean,boolean,text[]),
 public.contact_delivery_payload_v2(uuid,uuid) to service_role;
commit;
