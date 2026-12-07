# Vinterverkstan — production and ordering (V5)

The original portfolio main branch is unchanged. This folder contains the six-product Swedish catalogue, a password-protected-by-backend admin dashboard, and a Supabase SQL schema. Printing and Swish remain manual.

## Install
1. Create a new Supabase project (EU region is appropriate for Swedish customers). Open its SQL Editor and run schema.sql once in that new project.
2. In Authentication > Users, create your own admin account; copy its user UUID. Disable public signups in Auth settings. In SQL Editor run: insert into public.vv_admins(uid) values ('YOUR-AUTH-USER-UUID');
3. Edit config.js with the Project URL and the sb_publishable_... key from the project's Connect/API Keys screen. Do not use any secret key or service_role key. The public key is safe only with correctly tested RLS.
4. Download the V4 deploy ZIP containing the 19 WebP assets and copy its images/ directory into this folder. This repository does not yet include the image binaries. No STL files are distributed.
5. Publish this folder using Netlify Drop (or a static host allowing commercial catalogues). SQL is not needed on the public host; deploy index.html, admin.html, config.js, api.js, orders.js, admin.js, and images/. For a standalone repo, copy these files into it and connect Netlify to that repo. Do not change the existing portfolio main branch.
6. Visit /admin.html and sign in. Set daily printer hours, buffer, manual print times, verified product prices and availability. Requests default to paused. Confirm commercial licences, dimensions, LED safety and sale terms before opening.
7. Test with a dummy order: visitor submits, admin sees pending, admin enters remaining minutes and queues, admin sees the updated workload; visitor sees the fixed delivery window. Verify an anonymous browser cannot read orders or update settings; verify a signed-in non-admin cannot either. Confirm prices/quantities are validated server-side. Delete dummy data afterwards. Configure rate limiting / bot protection before broad public launch and define retention for customer data.

## Operation
- Add manual requests even with public intake paused, or accept incoming online requests.
- Update status and remaining print minutes as you work. Queue counts only queued and printing orders. Unknown times require manual entry before accepting into the queue. Completed/cancelled orders stop contributing.
- Admin production estimates use ceil((queued remaining minutes + new print minutes * (1 + buffer_pct/100)) / (daily_hours*60)) + extra_days. Public requests close at midnight at the end of 16 December 2026 (Europe/Stockholm), enforced in the browser and in vv_submit. Admins may enter manual orders afterward. The planned delivery window is 18–20 December 2026, subject to personal confirmation and available capacity. Confirm a delivery date manually. No printer connection, no automatic payments, no automatic notifications. Admin can export or delete orders.
- Catalogue prices are provisional; DB updates overwrite UI prices when connected. Images are AI-generated illustrations, not exact STL renders. Only use battery-operated LED lights, never real flames.
- Customer contact information is stored in Supabase; only allowlisted authenticated admin users can read it. Do not publish customer exports. Before opening, add your actual contact details, privacy notice/retention policy and anti-spam measures. No live database or hosting is configured by these commits alone.
