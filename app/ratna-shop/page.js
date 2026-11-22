import ShopClient from './ShopClient';

export const metadata = {
  title: 'Ratna Bhandar — Buy Navratna & Upratna Gemstones | रत्न भंडार',
  description:
    'Buy natural Navratna and Upratna gemstones for all nine grahas — Ruby, Pearl, Coral, Emerald, Pukhraj, Diamond, Neelam, Gomed, Lahsuniya and their substitutes. नवग्रहों के मुख्य रत्न एवं उपरत्न खरीदें।',
};

export default async function RatnaShopPage({ searchParams }) {
  const sp = await searchParams;
  const type = sp?.type === 'ratna' || sp?.type === 'upratna' ? sp.type : 'all';
  const planet = typeof sp?.graha === 'string' ? sp.graha : 'all';
  return <ShopClient key={`${type}-${planet}`} initialType={type} initialPlanet={planet} />;
}
