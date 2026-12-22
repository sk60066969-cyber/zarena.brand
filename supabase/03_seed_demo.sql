-- =====================================================================
--  ZARENA — DEMO CATALOGUE  (optional)
--
--  This file exists only so the design can be judged with realistic
--  products in place. Everything here is placeholder merchandising:
--  titles, fabrics and prices are invented and must be replaced with
--  your real catalogue before launch.
--
--  No reviews or testimonials are seeded. Writing fake customer reviews
--  would be dishonest to shoppers and is illegal advertising in most
--  markets, so those tables stay empty until real customers fill them.
--
--  To wipe the demo catalogue later:
--    delete from public.products; delete from public.categories;
-- =====================================================================

insert into public.categories (name, slug, description, sort_order) values
  ('New Arrivals',      'new-arrivals',      'The latest pieces to land at ZARÉNA.', 1),
  ('Unstitched',        'unstitched',        'Unstitched lawn, ready for your tailor.', 2),
  ('2 Piece',           '2-piece',           'Shirt and dupatta.', 3),
  ('3 Piece',           '3-piece',           'Shirt, dupatta and trouser.', 4),
  ('Embroidered',       'embroidered',       'Hand-guided thread work on fine lawn.', 5),
  ('Luxury Collection', 'luxury-collection', 'Our most considered pieces, in limited runs.', 6),
  ('Sale',              'sale',              'Reduced for a short while.', 7)
on conflict (slug) do nothing;

with c as (select slug, id from public.categories)
insert into public.products
  (sku, title, slug, description, fabric, components, piece_count, colour,
   category_id, price, compare_at_price, stock, is_new, is_featured, is_luxury)
values
  ('ZRN-LW-001','Meher Printed Lawn','meher-printed-lawn',
   'A soft printed lawn in muted rose, cut generously so it falls well once stitched. An everyday piece for warm afternoons.',
   'Pure Lawn','Shirt, Dupatta',2,'Rose',(select id from c where slug='2-piece'),4850,5900,24,true,true,false),

  ('ZRN-LW-002','Noor Embroidered Lawn','noor-embroidered-lawn',
   'Fine thread work across the front panel and sleeves, left plain at the back so the embroidery carries the piece.',
   'Embroidered Lawn','Embroidered Shirt, Chiffon Dupatta, Cambric Trouser',3,'Ivory',(select id from c where slug='embroidered'),9750,12500,16,true,true,false),

  ('ZRN-LW-003','Sahar Three Piece','sahar-three-piece',
   'A clean three piece in deep maroon with a tonal printed dupatta. Quiet enough for work, considered enough for an evening.',
   'Pure Lawn','Shirt, Dupatta, Trouser',3,'Maroon',(select id from c where slug='3-piece'),7450,null,31,false,true,false),

  ('ZRN-LW-004','Zohra Luxury Lawn','zohra-luxury-lawn',
   'Our heaviest embroidery this season, worked on fine lawn with a pure chiffon dupatta. Produced in a limited run.',
   'Luxury Lawn','Embroidered Shirt, Pure Chiffon Dupatta, Cambric Trouser',3,'Champagne',(select id from c where slug='luxury-collection'),24500,29000,8,true,true,true),

  ('ZRN-LW-005','Aiza Printed Two Piece','aiza-printed-two-piece',
   'A light digital print in sage, finished with a matching lawn dupatta. Easy to wear through the hottest months.',
   'Digital Printed Lawn','Shirt, Dupatta',2,'Sage',(select id from c where slug='2-piece'),4250,null,42,false,false,false),

  ('ZRN-LW-006','Rania Embroidered Three Piece','rania-embroidered-three-piece',
   'Neckline and daaman embroidery in champagne thread against a soft beige ground, with a plain trouser to balance it.',
   'Embroidered Lawn','Embroidered Shirt, Dupatta, Trouser',3,'Beige',(select id from c where slug='embroidered'),11250,13900,19,false,true,false),

  ('ZRN-LW-007','Hiba Everyday Lawn','hiba-everyday-lawn',
   'A simple printed lawn built for repeat wear. Colour-fast, pre-shrunk and cut with room to tailor.',
   'Pure Lawn','Shirt, Dupatta',2,'Powder Blue',(select id from c where slug='unstitched'),3950,4800,55,false,false,false),

  ('ZRN-LW-008','Dua Festive Three Piece','dua-festive-three-piece',
   'Sequin-touched embroidery on a dark ground, made for the evenings between Eid and the wedding season.',
   'Embroidered Lawn','Embroidered Shirt, Organza Dupatta, Trouser',3,'Charcoal',(select id from c where slug='luxury-collection'),18900,22500,11,true,false,true),

  ('ZRN-LW-009','Ayra Printed Lawn','ayra-printed-lawn',
   'An all-over floral print in warm terracotta. The dupatta carries the same print at a larger scale.',
   'Pure Lawn','Shirt, Dupatta, Trouser',3,'Terracotta',(select id from c where slug='3-piece'),6850,8200,27,false,false,false),

  ('ZRN-LW-010','Minal Chikankari Lawn','minal-chikankari-lawn',
   'Chikankari worked across the shirt in self thread, so the texture reads up close and the piece stays plain from a distance.',
   'Chikankari Lawn','Embroidered Shirt, Dupatta, Trouser',3,'White',(select id from c where slug='embroidered'),13500,null,14,true,true,false),

  ('ZRN-LW-011','Sana Summer Two Piece','sana-summer-two-piece',
   'A pared-back two piece in warm ivory with a thin gold stripe running through the weave.',
   'Pure Lawn','Shirt, Dupatta',2,'Ivory',(select id from c where slug='2-piece'),4650,5500,38,false,false,false),

  ('ZRN-LW-012','Inaya Signature Luxury','inaya-signature-luxury',
   'The piece the collection was built around: full-panel embroidery, hand-finished edges, and a pure chiffon dupatta.',
   'Luxury Lawn','Embroidered Shirt, Pure Chiffon Dupatta, Raw Silk Trouser',3,'Deep Maroon',(select id from c where slug='luxury-collection'),31500,36000,6,true,true,true)
on conflict (sku) do nothing;

insert into public.coupons (code, type, value, min_order, max_uses, expires_at) values
  ('WELCOME10', 'percent', 10,  4000,  500, now() + interval '90 days'),
  ('LAWN500',   'fixed',   500, 7000,  200, now() + interval '60 days'),
  ('EID15',     'percent', 15,  12000, 100, now() + interval '45 days')
on conflict (code) do nothing;
