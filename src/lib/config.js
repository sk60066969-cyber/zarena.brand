const env = import.meta.env;

export const SUPABASE_URL = (env.VITE_SUPABASE_URL || '').trim();
export const SUPABASE_ANON_KEY = (env.VITE_SUPABASE_ANON_KEY || '').trim();

/** True when both Supabase values are present — otherwise the site runs on local demo data. */
export const IS_LIVE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const WHATSAPP_NUMBER = (env.VITE_WHATSAPP_NUMBER || '923001234567').replace(/\D/g, '');
export const DELIVERY_CHARGE = Number(env.VITE_DELIVERY_CHARGE || 250);
export const FREE_DELIVERY_OVER = Number(env.VITE_FREE_DELIVERY_OVER || 5000);

export const BRAND = {
  name: 'ZARÉNA',
  tagline: 'Elegance Woven in Every Thread.',
};

export const PK_CITIES = [
  'Karachi','Lahore','Islamabad','Rawalpindi','Faisalabad','Multan','Peshawar','Quetta',
  'Hyderabad','Gujranwala','Sialkot','Bahawalpur','Sargodha','Sukkur','Larkana','Abbottabad',
  'Mardan','Mirpur','Gujrat','Sahiwal','Okara','Rahim Yar Khan','Jhelum','Dera Ghazi Khan',
];
