import { Link, useParams } from 'react-router-dom';
import { Breadcrumb } from '../components/ui/Bits';
import { WHATSAPP_NUMBER } from '../lib/config';
import Icon from '../components/ui/Icon';

/**
 * Policy and help pages. The wording below is a sensible starting point for a
 * Pakistani online clothing shop — have it checked against your own terms and
 * your obligations before launch. Nothing here is legal advice.
 */
const PAGES = {
  delivery: {
    title: 'Delivery information',
    blocks: [
      ['How long it takes', 'Orders are dispatched within one working day. Delivery takes 2–3 working days to Karachi, Lahore and Islamabad, and 3–5 working days to the rest of Pakistan. Deliveries do not run on Sundays or public holidays.'],
      ['What it costs', 'A flat delivery charge applies to every order, and delivery is free once your order passes the threshold shown in your bag. The exact amounts are set in your store settings.'],
      ['Cash on delivery', 'You pay the courier in cash when the parcel reaches you. Please have the exact amount ready — couriers often cannot give change.'],
      ['Tracking', 'Once your parcel leaves us we add the courier consignment number to your order. Find it under My orders, or on the Track your order page using your order number and phone.'],
    ],
  },
  returns: {
    title: 'Returns & exchanges',
    blocks: [
      ['The short version', 'Unstitched pieces can be exchanged within 7 days of delivery, provided the packaging is unopened and the fabric has not been cut, washed or stitched.'],
      ['What we cannot take back', 'Once fabric has been cut or stitched it cannot be resold, so we are unable to accept it back. The same applies to pieces bought in a clearance sale.'],
      ['If something is wrong', 'If a piece arrives damaged, or is not what you ordered, message us on WhatsApp within 48 hours with a photograph and your order number. We will replace it or refund you in full, and we cover the return cost.'],
      ['How to start an exchange', 'Message us on WhatsApp with your order number and what you would like instead. We will arrange collection and send the replacement once the original reaches us.'],
    ],
  },
  'fabric-guide': {
    title: 'Size & fabric guide',
    blocks: [
      ['Unstitched means unstitched', 'Every ZARÉNA piece arrives as cloth, not a finished garment. Your tailor cuts it to your own measurements, which is why a single piece fits anyone.'],
      ['How much cloth you get', 'A 2-piece suit contains a shirt length and a dupatta. A 3-piece adds a trouser length. The exact components are listed on each product page under Includes.'],
      ['Our fabrics', 'Pure lawn is light and breathable, made for Pakistani summers. Embroidered lawn carries thread work on the same base cloth. Chiffon and organza dupattas are sheerer and reserved for our luxury pieces. Cambric trousers are a touch heavier, so they hang well.'],
      ['Caring for it', 'Wash the first time separately in cold water. Do not bleach. Dry in shade — direct sun fades print over time. Press on a medium setting from the reverse, and press embroidery face-down on a towel.'],
    ],
  },
  contact: {
    title: 'Contact us',
    blocks: [
      ['WhatsApp', 'The fastest way to reach us. We answer between 10am and 8pm, Monday to Saturday.'],
      ['Email', 'Write to us for anything that needs a paper trail — order problems, wholesale enquiries, press.'],
      ['Wholesale and stockists', 'If you run a boutique and would like to carry ZARÉNA, message us with your shop name and city.'],
    ],
  },
  privacy: {
    title: 'Privacy policy',
    blocks: [
      ['What we collect', 'When you place an order we collect your name, phone number and delivery address, so that we can get your parcel to you. If you create an account we also hold your email address. We do not collect payment card details — cash on delivery means money changes hands at your door.'],
      ['How we use it', 'Your details are used to fulfil and deliver your order, to answer your questions, and — only if you have asked for it — to tell you when a new collection lands. We do not sell your data to anyone.'],
      ['Who else sees it', 'Your name, phone number and address are shared with the courier delivering your parcel, because they cannot deliver it otherwise. Our website and database are hosted by Supabase.'],
      ['Your choices', 'You can ask us to correct or delete your account and order history at any time. Message us on WhatsApp or by email and we will action it.'],
      ['Before you publish', 'Have this page reviewed against Pakistan\u2019s Personal Data Protection legislation and any platform requirements that apply to you. This text is a starting point, not legal advice.'],
    ],
  },
  terms: {
    title: 'Terms & conditions',
    blocks: [
      ['Orders', 'Placing an order is an offer to buy. We confirm your order by message, and we may decline or cancel an order if the piece has sold out or we cannot deliver to your address.'],
      ['Prices', 'All prices are in Pakistani Rupees and include applicable taxes unless stated otherwise. Prices are confirmed at the moment your order is placed — your bag is recalculated on our server at checkout.'],
      ['Colour', 'Screens render colour differently. We photograph pieces as faithfully as we can, but a small variation between the photograph and the cloth is normal and is not a fault.'],
      ['Returns', 'Our exchange policy is set out on the Returns & exchanges page and forms part of these terms.'],
      ['Before you publish', 'Have this page reviewed by someone qualified in Pakistani consumer and e-commerce law before you launch. This text is a starting point, not legal advice.'],
    ],
  },
};

export default function Info() {
  const { page } = useParams();
  const content = PAGES[page];

  if (!content) {
    return (
      <div className="shell py-20 text-center">
        <h1 className="display text-3xl text-maroon">Page not found</h1>
        <Link to="/" className="btn-outline mt-8">Back to the shop</Link>
      </div>
    );
  }

  return (
    <div className="shell py-10">
      <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: content.title }]} />
      <h1 className="display mt-4 text-4xl text-maroon sm:text-5xl">{content.title}</h1>

      <div className="mt-12 max-w-2xl space-y-9">
        {content.blocks.map(([heading, body]) => (
          <section key={heading}>
            <h2 className="font-serif text-xl text-maroon">{heading}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-charcoal/70">{body}</p>
          </section>
        ))}
      </div>

      <div className="mt-14 flex flex-wrap gap-4 border-t border-charcoal/10 pt-10">
        <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="btn-primary">
          <Icon name="chat" size={14} /> Message us on WhatsApp
        </a>
        <Link to="/track" className="btn-outline">Track an order</Link>
      </div>
    </div>
  );
}
