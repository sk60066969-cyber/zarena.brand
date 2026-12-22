import { WHATSAPP_NUMBER, BRAND } from '../../lib/config';
import Icon from '../ui/Icon';

export default function WhatsAppButton() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello ${BRAND.name}, I would like to ask about a piece on your website.`
  )}`;

  return (
    <a href={href} target="_blank" rel="noreferrer"
       aria-label="Message ZARÉNA on WhatsApp"
       className="group fixed bottom-6 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-500 ease-silk hover:scale-105 sm:bottom-8 sm:right-8">
      <Icon name="chat" size={24} strokeWidth={1.6} />
      <span className="pointer-events-none absolute right-16 hidden whitespace-nowrap rounded-sm bg-charcoal px-3 py-2 text-[11px] text-ivory opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:block">
        Chat with us
      </span>
    </a>
  );
}
