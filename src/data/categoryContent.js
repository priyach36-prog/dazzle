export const categoryContent = {
  rings: {
    title: 'Laboratory-Grown Diamond Rings in India',
    description:
      'Explore IGI-certified laboratory-grown diamond solitaire, halo, three-stone, eternity band, and bespoke rings crafted in BIS-hallmarked gold and Pt 950 platinum.',
    h1: 'Laboratory-Grown Diamond Rings',
    intro:
      'From six-prong engagement solitaires and hidden-halo settings to architectural emerald-cut and east-west marquise bands, every Dazzle ring is proportioned for optical brilliance and daily structural security. Shortlist silhouettes in INR, then confirm exact carat weight, 4Cs, BIS HUID hallmarking or platinum purity, and finger sizing during consultation.',
    buyerNotes: [
      'Prioritise Ideal or Excellent cut proportions before chasing higher colour grades—cut geometry determines up to 70% of visible brilliance and fire.',
      'Select setting profile to match daily wear: low-profile bezels and four- or six-prong cathedrals protect girdles during active routines, while pavé galleries maximise sparkle.',
      'Every ring order includes written confirmation of IGI grading details, Indian ring sizing, metal purity (14K/18K BIS HUID gold or Pt 950 platinum), and post-delivery resizing eligibility.',
    ],
    guideLinks: [
      { label: 'Engagement Rings Guide', href: '/laboratory-grown-diamond-engagement-rings/' },
      { label: 'Ring Buying Checklist', href: '/diamond-ring-buying-checklist/' },
      { label: 'Certified Diamond Rings', href: '/certified-laboratory-grown-diamond-rings/' },
      { label: 'Bespoke Ring Studio', href: '/bespoke-laboratory-grown-diamond-rings/' },
    ],
  },
  necklaces: {
    title: 'Laboratory-Grown Diamond Pendants & Necklaces in India',
    description:
      'Discover IGI-certified laboratory-grown diamond solitaire pendants, halo drops, emerald-cut necklaces, and bezel settings crafted in BIS-hallmarked gold and platinum.',
    h1: 'Laboratory-Grown Diamond Pendants & Necklaces',
    intro:
      'Diamond pendants sit directly in the observer’s sightline without the sizing constraints of rings, making them enduring choices for daily wear, milestone anniversaries, and family gifting across India. Compare solitaire, bezel, emerald-cut, pear-drop, and bar silhouettes in transparent INR pricing.',
    buyerNotes: [
      'Match chain length to neckline: 16 inches rests cleanly at the collarbone for daily wear, while 18 inches provides classic drape over both Indian and western attire.',
      'Verify bail engineering and clasp security—fixed-bail bezels prevent flipping during movement, while articulated bails allow fluid shimmer.',
      'Every pendant quotation documents centre-stone carat weight, IGI report verification where applicable, chain gold purity (14K/18K BIS HUID), and insured delivery timelines.',
    ],
    guideLinks: [
      { label: 'Pendant Buying Guide', href: '/laboratory-grown-diamond-pendants/' },
      { label: 'Bespoke Pendant Commissions', href: '/custom-laboratory-grown-diamond-jewellery/' },
      { label: 'IGI Certification Guide', href: '/igi-certified-laboratory-grown-diamonds/' },
    ],
  },
  earrings: {
    title: 'Laboratory-Grown Diamond Earrings in India',
    description:
      'Shop matched pairs of IGI-certified laboratory-grown diamond studs, halo earrings, huggie hoops, and pear drops in BIS-hallmarked 14K/18K gold and platinum.',
    h1: 'Laboratory-Grown Diamond Earrings',
    intro:
      'Fine diamond earrings demand precision pair-matching—not merely identical total carat weight, but harmonised diameter, pavilion depth, colour tone, and light return across both ears. Explore daily-wear studs, hinged huggies, and occasion drops engineered for balanced comfort.',
    buyerNotes: [
      'Always verify millimetre spread alongside total carat weight so left and right stones sit identically on the ear lobe.',
      'Choose Indian-preferred screw-back posts for maximum daily security on solitaire studs, push-backs for quick removal, or double-click hinged locks for huggie hoops.',
      'Ask our desk for paired IGI grading reports on higher-carat studs along with BIS HUID gold purity confirmation before dispatch.',
    ],
    guideLinks: [
      { label: 'Earrings Buying Guide', href: '/laboratory-grown-diamond-earrings/' },
      { label: 'Custom Matched Pairs', href: '/custom-laboratory-grown-diamond-jewellery/' },
      { label: 'Insured Pan-India Shipping', href: '/shipping-policy/' },
    ],
  },
  bracelets: {
    title: 'Laboratory-Grown Diamond Bracelets & Tennis Bracelets in India',
    description:
      'Explore IGI-certified laboratory-grown diamond tennis bracelets, graduated line bracelets, station chains, and hinged bangles crafted in BIS-hallmarked gold.',
    h1: 'Laboratory-Grown Diamond Bracelets',
    intro:
      'A well-engineered diamond bracelet must articulate effortlessly around the wrist without flipping, snagging fabric, or stressing individual prongs. Browse continuous tennis lines, delicate station chains, and hinged bangles crafted with calibrated laboratory-grown diamonds.',
    buyerNotes: [
      'Measure wrist circumference cleanly and add 0.5 to 0.75 inches for tennis bracelets so the articulated links drape fluidly without twisting.',
      'Verify double-safety closure engineering—a recessed box clasp backed by dual figure-eight safety latches is essential for multi-carat line bracelets.',
      'Every bracelet specification sheet records total carat weight, calibrated stone colour/clarity range, gross gold weight, BIS HUID hallmarking, and insured courier handover.',
    ],
    guideLinks: [
      { label: 'Bespoke Bracelet Commissions', href: '/custom-laboratory-grown-diamond-jewellery/' },
      { label: 'Certification & Hallmarking Policy', href: '/certification-policy/' },
      { label: 'Return & Exchange Policy', href: '/return-exchange-policy/' },
    ],
  },
  custom: {
    title: 'Bespoke Laboratory-Grown Diamond Jewellery Commissions in India',
    description:
      'Commission made-to-order laboratory-grown diamond engagement rings, bridal suites, anniversary pendants, and tennis bracelets with CAD approval and IGI verification.',
    h1: 'Bespoke Laboratory-Grown Diamond Commissions',
    intro:
      'When an heirloom vision, engagement milestone, or specific carat-and-setting proportion cannot be satisfied by off-the-shelf inventory, Dazzle’s bespoke studio engineers your piece from stone selection and 3D CAD rendering through master hand-setting and insured delivery across India.',
    buyerNotes: [
      'Begin with reference sketches, occasion date, INR budget band, and preferred metal—no prior gemological jargon is required.',
      'Review stone video/report details and approve 3D CAD proportions in writing before casting or advance production begins.',
      'All bespoke commissions carry explicit written lead times, BIS HUID hallmarking or Pt 950 certification, and clear custom-order policy documentation.',
    ],
    guideLinks: [
      { label: 'Bespoke Order Policy', href: '/custom-order-policy/' },
      { label: 'Private Consultation Desk', href: '/laboratory-grown-diamond-consultation/' },
      { label: 'Bhagalpur Studio Appointments', href: '/laboratory-grown-diamonds-in-bhagalpur/' },
    ],
  },
};

export function getCategoryContent(category) {
  return (
    categoryContent[category] || {
      title: `${category} Laboratory-Grown Diamond Jewellery`,
      description: `Explore IGI-certified ${category} laboratory-grown diamond jewellery crafted in BIS-hallmarked gold and platinum from Dazzle India.`,
      h1: `${category} Laboratory-Grown Diamond Jewellery`,
      intro:
        'Shortlist certified designs by silhouette, metal purity, INR budget, and delivery timeline, then confirm full gemological documentation during private consultation.',
      buyerNotes: [
        'Every order includes written stone origin disclosure, independent grading guidance, BIS HUID hallmarking or Pt 950 verification, and insured pan-India delivery.',
      ],
      guideLinks: [
        { label: 'Full Catalogue', href: '/collections/' },
        { label: 'Private Consultation', href: '/laboratory-grown-diamond-consultation/' },
      ],
    }
  );
}
