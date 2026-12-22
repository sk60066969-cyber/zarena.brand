// Demo catalogue — mirrors supabase/03_seed_demo.sql so the site is viewable
// before Supabase is connected. Placeholder merchandising, not real stock.

export const demoCategories = [
  { id: 'c1', name: 'New Arrivals',      slug: 'new-arrivals',      sort_order: 1, is_active: true, description: 'The latest pieces to land at ZARÉNA.' },
  { id: 'c2', name: 'Unstitched',        slug: 'unstitched',        sort_order: 2, is_active: true, description: 'Unstitched lawn, ready for your tailor.' },
  { id: 'c3', name: '2 Piece',           slug: '2-piece',           sort_order: 3, is_active: true, description: 'Shirt and dupatta.' },
  { id: 'c4', name: '3 Piece',           slug: '3-piece',           sort_order: 4, is_active: true, description: 'Shirt, dupatta and trouser.' },
  { id: 'c5', name: 'Embroidered',       slug: 'embroidered',       sort_order: 5, is_active: true, description: 'Hand-guided thread work on fine lawn.' },
  { id: 'c6', name: 'Luxury Collection', slug: 'luxury-collection', sort_order: 6, is_active: true, description: 'Our most considered pieces, in limited runs.' },
  { id: 'c7', name: 'Sale',              slug: 'sale',              sort_order: 7, is_active: true, description: 'Reduced for a short while.' },
];

const p = (id, sku, title, slug, description, fabric, components, piece_count, colour,
           category_id, price, compare_at_price, stock, is_new, is_featured, is_luxury) =>
  ({ id, sku, title, slug, description, fabric, components, piece_count, colour, category_id,
     price, compare_at_price, stock, is_new, is_featured, is_luxury,
     is_active: true, rating_avg: 0, rating_count: 0,
     created_at: new Date(Date.now() - id.charCodeAt(1) * 36e5).toISOString(),
     product_images: [] });

export const demoProducts = [
  p('p1','ZRN-LW-001','Meher Printed Lawn','meher-printed-lawn',
    'A soft printed lawn in muted rose, cut generously so it falls well once stitched. An everyday piece for warm afternoons.',
    'Pure Lawn','Shirt, Dupatta',2,'Rose','c3',4850,5900,24,true,true,false),
  p('p2','ZRN-LW-002','Noor Embroidered Lawn','noor-embroidered-lawn',
    'Fine thread work across the front panel and sleeves, left plain at the back so the embroidery carries the piece.',
    'Embroidered Lawn','Embroidered Shirt, Chiffon Dupatta, Cambric Trouser',3,'Ivory','c5',9750,12500,16,true,true,false),
  p('p3','ZRN-LW-003','Sahar Three Piece','sahar-three-piece',
    'A clean three piece in deep maroon with a tonal printed dupatta. Quiet enough for work, considered enough for an evening.',
    'Pure Lawn','Shirt, Dupatta, Trouser',3,'Maroon','c4',7450,null,31,false,true,false),
  p('p4','ZRN-LW-004','Zohra Luxury Lawn','zohra-luxury-lawn',
    'Our heaviest embroidery this season, worked on fine lawn with a pure chiffon dupatta. Produced in a limited run.',
    'Luxury Lawn','Embroidered Shirt, Pure Chiffon Dupatta, Cambric Trouser',3,'Champagne','c6',24500,29000,8,true,true,true),
  p('p5','ZRN-LW-005','Aiza Printed Two Piece','aiza-printed-two-piece',
    'A light digital print in sage, finished with a matching lawn dupatta. Easy to wear through the hottest months.',
    'Digital Printed Lawn','Shirt, Dupatta',2,'Sage','c3',4250,null,42,false,false,false),
  p('p6','ZRN-LW-006','Rania Embroidered Three Piece','rania-embroidered-three-piece',
    'Neckline and daaman embroidery in champagne thread against a soft beige ground, with a plain trouser to balance it.',
    'Embroidered Lawn','Embroidered Shirt, Dupatta, Trouser',3,'Beige','c5',11250,13900,19,false,true,false),
  p('p7','ZRN-LW-007','Hiba Everyday Lawn','hiba-everyday-lawn',
    'A simple printed lawn built for repeat wear. Colour-fast, pre-shrunk and cut with room to tailor.',
    'Pure Lawn','Shirt, Dupatta',2,'Powder Blue','c2',3950,4800,55,false,false,false),
  p('p8','ZRN-LW-008','Dua Festive Three Piece','dua-festive-three-piece',
    'Sequin-touched embroidery on a dark ground, made for the evenings between Eid and the wedding season.',
    'Embroidered Lawn','Embroidered Shirt, Organza Dupatta, Trouser',3,'Charcoal','c6',18900,22500,11,true,false,true),
  p('p9','ZRN-LW-009','Ayra Printed Lawn','ayra-printed-lawn',
    'An all-over floral print in warm terracotta. The dupatta carries the same print at a larger scale.',
    'Pure Lawn','Shirt, Dupatta, Trouser',3,'Terracotta','c4',6850,8200,27,false,false,false),
  p('p10','ZRN-LW-010','Minal Chikankari Lawn','minal-chikankari-lawn',
    'Chikankari worked across the shirt in self thread, so the texture reads up close and the piece stays plain from a distance.',
    'Chikankari Lawn','Embroidered Shirt, Dupatta, Trouser',3,'White','c5',13500,null,14,true,true,false),
  p('p11','ZRN-LW-011','Sana Summer Two Piece','sana-summer-two-piece',
    'A pared-back two piece in warm ivory with a thin gold stripe running through the weave.',
    'Pure Lawn','Shirt, Dupatta',2,'Ivory','c3',4650,5500,38,false,false,false),
  p('p12','ZRN-LW-012','Inaya Signature Luxury','inaya-signature-luxury',
    'The piece the collection was built around: full-panel embroidery, hand-finished edges, and a pure chiffon dupatta.',
    'Luxury Lawn','Embroidered Shirt, Pure Chiffon Dupatta, Raw Silk Trouser',3,'Deep Maroon','c6',31500,36000,6,true,true,true),
];

export const demoCoupons = [
  { id: 'k1', code: 'WELCOME10', type: 'percent', value: 10,  min_order: 4000,  max_uses: 500, used_count: 0, is_active: true, expires_at: null },
  { id: 'k2', code: 'LAWN500',   type: 'fixed',   value: 500, min_order: 7000,  max_uses: 200, used_count: 0, is_active: true, expires_at: null },
  { id: 'k3', code: 'EID15',     type: 'percent', value: 15,  min_order: 12000, max_uses: 100, used_count: 0, is_active: true, expires_at: null },
];

// Deliberately empty. Fake reviews mislead shoppers and are unlawful
// advertising in most markets — these fill up from real customers only.
export const demoReviews = [];
