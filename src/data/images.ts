// Licensed Unsplash photography (Unsplash License). Index-addressed; see docs in README.
export const PHOTO_IDS = [
  "1515886657613-9f3515b0c78f",
  "1490481651871-ab68de25d43d",
  "1483985988355-763728e1935b",
  "1507003211169-0a1dd7228f2d",
  "1521572163474-6864f9cf17ab",
  "1523381210434-271e8be1f52b",
  "1594633312681-425c7b97ccd1",
  "1539109136881-3be0616acf4b",
  "1509631179647-0177331693ae",
  "1496747611176-843222e1e57c",
  "1485968579580-b6d095142e6e",
  "1487222477894-8943e31ef7b2",
  "1503342217505-b0a15ec3261c",
  "1617137968427-85924c800a22",
  "1488161628813-04466f872be2",
  "1516257984-b1b4d707412e",
  "1552374196-1ab2a1c593e8",
  "1500648767791-00dcc994a43e",
  "1548036328-c9fa89d128fa",
  "1584917865442-de89df76afd3",
  "1553062407-98eeb64c6a62",
  "1572635196237-14b3f281503f",
  "1511499767150-a48a237f0083",
  "1524592094714-0f0654e20314",
  "1523170335258-f5ed11844a49",
  "1627123424574-724758594e93",
  "1624222247344-550fb60583dc",
  "1601924994987-69e26d50dc26",
  "1598033129183-c4f50c736f10",
  "1602810318383-e386cc2a3ccf",
  "1596755094514-f87e34085b2c",
  "1576566588028-4147f3842f27",
  "1583743814966-8936f5b7be1a",
  "1586790170083-2f9ceadc732d",
  "1591047139829-d91aecb6caea",
  "1551028719-00167b16eac5",
  "1544022613-e87ca75a784a",
  "1624378439575-d8705ad7ae80",
  "1542272604-787c3835535d",
  "1541099649105-f69ad21f3246",
  "1434389677669-e08b4cac3105",
  "1595777457583-95e059d581b8",
  "1572804013309-59a88b7e92f1",
  "1566174053879-31528523f8ae",
  "1583496661160-fb5886a0aaaa",
  "1576871337622-98d48d1cf531",
  "1620799140408-edc6dcb6d633",
  "1601762603339-fd61e28b698a",
  "1558171813-4c088753af8f",
  "1520975954732-35dd22299614",
  "1490114538077-0a7f8cb49891",
  "1506794778202-cad84cf45f1d",
  "1531746020798-e6953c6e8e04",
  "1529139574466-a303027c1d8b",
  "1524504388940-b1c1722653e1",
  "1469334031218-e382a71b716b",
  "1475180098004-ca77a66827be",
  "1492707892479-7bc8d5a4ee93",
  "1550614000-4895a10e1bfd",
  "1581044777550-4cfa60707c03",
  "1554412933-514a83d2f3c8",
  "1558769132-cb1aea458c5e",
  "1445205170230-053b83016050",
  "1617127365659-c47fa864d8bc",
  "1622519407650-3df9883f76a5",
  "1593030761757-71fae45fa0e7",
  "1507679799987-c73779587ccf",
  "1594938298603-c8148c4dae35",
  "1621072156002-e2fccdc0b176",
  "1617922001439-4a2e6562f328",
  "1611312449408-fcece27cdbb7",
  "1539533018447-63fcce2678e3",
  "1612336307429-8a898d10e223",
  "1515372039744-b8f02a3ae446",
  "1505022610485-0249ba5b3675",
  "1512436991641-6745cdb1723f",
  "1479064555552-3ef4979f8908",
  "1537832816519-689ad163238b",
  "1588117260148-b47818741c74",
  "1618354691373-d851c5c3a990",
  "1622445275463-afa2ab738c34",
  "1603252109303-2751441dd157",
  "1564584217132-2271feaeb3c5",
  "1608256246200-53e635b5b65f",
  "1594223274512-ad4803739b7c",
  "1590874103328-eac38a683ce7",
  "1585386959984-a4155224a1ad",
  "1611085583191-a3b181a88401",
  "1606760227091-3dd870d97f1d",
  "1617038220319-276d3cfab638",
  "1595341888016-a392ef81b7de",
  "1630173250799-2813d34ed14b",
  "1578587018452-892bacefd3f2",
  "1542295669297-4d352b042bca",
  // 94–102: curated editorial additions (Unsplash licence, checked for logos)
  "1702325107940-88f9cd4468c2", // 94 black bucket bag, studio light
  "1664187284276-2f3254cdc7dc", // 95 black top-handle bag in raking sunlight
  "1628149453636-23e882b3c1fc", // 96 pleated black tote in hand
  "1613915617430-8ab0fd7c6baf", // 97 woman in grey tailoring, b&w
  "1664076458686-3449062080ac", // 98 satin column dress, evening gloves
  "1587115924362-622c3fa065bd", // 99 woman in wool coat, dramatic light
  "1645561305577-4cb5be67a40a", // 100 oversized wool shirt-jacket, b&w
  "1659522761084-79196b64abe4", // 101 ivory suit in motion, b&w
  "1637536701369-f815af927b59", // 102 black dress, hands clasped
] as const;

/**
 * A photo is either an index into PHOTO_IDS (licensed Unsplash stand-ins) or the name of a
 * NOIR campaign image supplied by the brand owner, stored in /public/campaign as WebP
 * (full size plus a 480px version).
 */
export type Photo = number | CampaignPhoto;
export const CAMPAIGN = {
  "w-ivory-blouse": 735, "m-leather-jacket": 736, "m-camel-blazer": 576, "m-grey-peacoat": 1080,
  "m-tweed-blazer": 736, "m-navy-peacoat": 800, "m-green-crewneck": 736, "m-sweater-vest": 698,
  "w-gold-slip-dress": 736, "w-white-piped-suit": 736, "w-wrap-blazer": 736, "j-ear-stack": 1024,
  "j-ring-stack": 736, "j-gold-hands": 736, "j-coin-layers": 736, "j-paperclip-chain": 736,
  "j-byzantine-bracelet": 736, "j-cuban-chain": 1200, "j-onyx-signet": 1200,
} as const;
export type CampaignPhoto = keyof typeof CAMPAIGN;
export const isCampaign = (n: Photo): n is CampaignPhoto => typeof n === "string";

/** Image URL: local campaign file, or an optimized, cropped Unsplash CDN URL. */
export function photoUrl(n: Photo, w = 900, h?: number, q = 72) {
  if (isCampaign(n)) return `/campaign/${n}${w <= 520 ? "-480" : ""}.webp`;
  const id = PHOTO_IDS[n];
  const hp = h ? `&h=${h}` : "";
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces,entropy&w=${w}${hp}&q=${q}`;
}

export function photoSrcSet(n: Photo, ratio?: number) {
  if (isCampaign(n)) return `/campaign/${n}-480.webp 480w, /campaign/${n}.webp ${CAMPAIGN[n]}w`;
  return [400, 700, 1000, 1400, 1900]
    .map((w) => `${photoUrl(n, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`)
    .join(", ");
}
