// scripts/lib/product-photo-specs.mjs
// Specification-driven product photography model for Dazzle (mydazzle.in).
// Used by scripts/generate-product-photos.mjs and scripts/check-product-media.mjs.

export const STUDIO_STYLE_GUIDE = {
  aspectRatio: '1:1',
  recommendedResolution: '1024x1024',
  surface:
    'soft warm taupe-grey matte stone suede surface with subtle fine micro-texture and gentle natural depth-of-field falloff',
  lighting:
    'diffused luxury softbox studio lighting with controlled specular highlights, crisp realistic diamond facets with natural white brilliance and subtle fire, no harsh glare or color cast',
  framing:
    'centered product composition with generous breathing room around edges so square (1:1) and portrait (4:5) responsive cards never clip the piece',
  exclusions:
    'no text, no watermark, no brand logo overlay, no price tags, no hands unless explicitly specified for a lifestyle/model supporting shot',
};

/**
 * Known legacy shared product assets and their single authentic product owner.
 * Any other product referencing these files is flagged for product-specific photography.
 */
export const VERIFIED_ASSET_OWNERS = {
  '/images/products/solitaire-round-1.png': {
    ownerId: 'solitaire-round-ring',
    category: 'rings',
    metalFamily: 'white',
    cutFamily: 'round',
    role: 'main',
  },
  '/images/products/solitaire-round-2.png': {
    ownerId: 'solitaire-round-ring',
    category: 'rings',
    metalFamily: 'white',
    cutFamily: 'round',
    role: 'gallery',
  },
  '/images/products/solitaire-round-3.png': {
    ownerId: 'solitaire-round-ring',
    category: 'rings',
    metalFamily: 'white',
    cutFamily: 'round',
    role: 'gallery',
  },
  '/images/products/solitaire-round-4.png': {
    ownerId: 'solitaire-round-ring',
    category: 'rings',
    metalFamily: 'white',
    cutFamily: 'round',
    role: 'gallery',
  },
  '/images/products/cocktail-ring-1.png': {
    ownerId: 'cocktail-ring-floral',
    category: 'rings',
    metalFamily: 'rose',
    cutFamily: 'pear',
    role: 'main',
  },
  '/images/products/cocktail-ring-2.png': {
    ownerId: 'cocktail-ring-floral',
    category: 'rings',
    metalFamily: 'rose',
    cutFamily: 'pear',
    role: 'gallery',
  },
  '/images/products/cocktail-ring-3.png': {
    ownerId: 'cocktail-ring-floral',
    category: 'rings',
    metalFamily: 'rose',
    cutFamily: 'pear',
    role: 'gallery',
  },
  '/images/products/emerald-pendant-1.png': {
    ownerId: 'emerald-cut-pendant',
    category: 'necklaces',
    metalFamily: 'white',
    cutFamily: 'emerald',
    role: 'main',
  },
  '/images/products/emerald-pendant-2.png': {
    ownerId: 'emerald-cut-pendant',
    category: 'necklaces',
    metalFamily: 'white',
    cutFamily: 'emerald',
    role: 'gallery',
  },
  '/images/products/bracelet1.png': {
    ownerId: 'classic-laboratory-grown-diamond-tennis-bracelet',
    category: 'bracelets',
    metalFamily: 'white',
    cutFamily: 'round',
    role: 'main',
  },
  '/images/products/bracelet2.png': {
    ownerId: null,
    category: 'bracelets',
    metalFamily: 'yellow',
    cutFamily: 'round',
    role: 'legacy',
  },
};

const DESIGN_OVERRIDES = {
  'bezel-set-laboratory-grown-diamond-pendant':
    '18K yellow gold solitaire pendant featuring a 0.50 carat round brilliant laboratory-grown diamond enclosed in a smooth polished full yellow gold bezel with a delicate tapered bail suspended on a fine 18K yellow gold cable chain',
  'round-bezel-laboratory-grown-diamond-pendant':
    '18K yellow gold minimalist floating bezel necklace featuring a 0.50 carat round brilliant laboratory-grown diamond set in a sleek stationary full yellow gold bezel directly integrated into both sides of a delicate 18K yellow gold cable chain',
  'classic-solitaire-laboratory-grown-diamond-pendant':
    '18K white gold classic solitaire pendant featuring a 0.75 carat round brilliant laboratory-grown diamond held in four delicate claw prongs with a polished V-shaped rabbit-ear bail suspended on a fine 18K white gold cable chain',
  'emerald-bar-laboratory-grown-diamond-necklace':
    '18K white gold horizontal bar necklace featuring a sleek linear row of 0.65 carat total weight step-cut emerald-cut laboratory-grown diamonds set seamlessly in a fine polished white gold bar suspended between both ends of a delicate 18K white gold chain',
  'emerald-cut-laboratory-grown-diamond-pendant':
    '18K white gold modern solitaire pendant featuring a 0.75 carat rectangular step-cut emerald-cut laboratory-grown diamond held in four sleek corner prongs with a minimalist hidden sliding bail on a delicate 18K white gold box chain',
  'halo-laboratory-grown-diamond-pendant':
    '18K white gold halo pendant featuring a 0.65 carat round brilliant centre laboratory-grown diamond encircled by a sparkling micro-pave diamond halo suspended from a fine 18K white gold cable chain',
  'halo-pear-laboratory-grown-diamond-pendant':
    '18K yellow gold pear halo pendant featuring a 0.90 carat teardrop pear-cut laboratory-grown diamond framed by a delicate micro-pave diamond halo suspended on a fine 18K yellow gold cable chain',
  'pear-drop-laboratory-grown-diamond-pendant':
    '18K rose gold pear solitaire drop pendant featuring a 0.70 carat teardrop pear-cut laboratory-grown diamond held in a refined V-tip and prong basket suspended gracefully from a slim 18K rose gold bail and fine rose gold chain',
  'simple-silver-necklace':
    '925 sterling silver everyday minimalist pendant necklace featuring a petite 0.10 carat round brilliant laboratory-grown diamond in a dainty bright polished sterling silver four-prong solitaire setting on a slender silver cable chain',

  'bracelet-large-diamonds':
    '18K white gold fine diamond chain bracelet featuring 0.75 carat total weight of spaced round brilliant laboratory-grown diamonds in gleaming white gold bezel-and-prong links along a delicate polished 18K white gold cable chain',
  'graduated-laboratory-grown-diamond-tennis-bracelet':
    '18K white gold 3.00 carat total weight graduated diamond tennis bracelet where round brilliant laboratory-grown diamonds smoothly taper larger toward the center stone in low-profile four-prong 18K white gold baskets',
  'openable-laboratory-grown-diamond-bangle':
    '18K rose gold sleek hinged oval openable diamond bangle bracelet lined smoothly across the top arc with 1.50 carat total weight of sparkling shared-prong round laboratory-grown diamonds in warm polished 18K rose gold',
  'rose-gold-laboratory-grown-diamond-bracelet':
    '18K rose gold delicate everyday chain bracelet featuring 0.50 carat total weight of petite round brilliant laboratory-grown diamonds set gracefully along a fine warm 18K rose gold link chain',
  'station-laboratory-grown-diamond-bracelet':
    '18K yellow gold diamonds-by-the-yard station bracelet featuring 0.75 carat total weight of evenly spaced bezel-set round laboratory-grown diamonds linked along a slender polished 18K yellow gold cable chain',

  'classic-laboratory-grown-diamond-stud-earrings':
    'matched pair of 18K white gold classic diamond stud earrings totaling 1.00 carat (0.50 carat each), crisp round brilliant laboratory-grown diamonds set in four-prong martini basket white gold settings arranged cleanly side by side',
  'diamond-stud-earrings':
    'matched pair of warm 14K yellow gold petite everyday diamond stud earrings totaling 0.50 carat (0.25 carat each), sparkling round brilliant laboratory-grown diamonds in refined four-prong 14K yellow gold basket settings arranged cleanly side by side',
  'drop-laboratory-grown-diamond-earrings':
    'matched pair of 18K white gold linear diamond drop earrings totaling 1.10 carat, featuring slender articulated vertical drops of sparkling round brilliant laboratory-grown diamonds in bright 18K white gold settings',
  'halo-laboratory-grown-diamond-stud-earrings':
    'matched pair of 18K yellow gold halo diamond stud earrings totaling 0.80 carat, each featuring a round centre laboratory-grown diamond framed by a delicate micro-pave diamond halo in polished 18K yellow gold',
  'huggie-laboratory-grown-diamond-earrings':
    'matched pair of petite 14K yellow gold daily-wear hinged huggie earrings totaling 0.35 carat, close-fitting small yellow gold hoops lined down the front face with fine sparkling micro-pave laboratory-grown diamonds',
  'huggie-laboratory-grown-diamond-hoop-earrings':
    'matched pair of 18K yellow gold shared-prong diamond huggie hoop earrings totaling 0.60 carat, slightly fuller sculpted 18K yellow gold hoops set with prominent sparkling round laboratory-grown diamonds along the front curve',
  'minimal-laboratory-grown-diamond-nose-pin':
    'ultra-dainty Indian fine jewellery 18K yellow gold diamond nose pin (nose stud) featuring a single crisp 0.08 carat round brilliant laboratory-grown diamond held in a sleek low-profile four-prong 18K yellow gold setting with slender curved gold stem',
  'oval-laboratory-grown-diamond-stud-earrings':
    'matched pair of 18K yellow gold oval diamond stud earrings totaling 1.20 carat (0.60 carat each), elongated oval-cut laboratory-grown diamonds set cleanly in four delicate 18K yellow gold claw prongs arranged side by side',
  'pear-drop-laboratory-grown-diamond-earrings':
    'matched pair of 18K rose gold pear-cut diamond drop earrings totaling 1.20 carat, luminous teardrop pear laboratory-grown diamonds suspended gracefully below slim diamond-accented 18K rose gold drop tops',

  'cushion-halo-laboratory-grown-diamond-ring':
    '18K rose gold engagement ring featuring a 1.25 carat cushion-cut laboratory-grown diamond surrounded by a delicate sparkling micro-pave diamond halo on a slender polished 18K rose gold band',
  'cushion-pave-laboratory-grown-diamond-ring':
    '18K white gold engagement ring featuring a 1.10 carat cushion-cut laboratory-grown diamond held in four crisp claw prongs without a halo, set on a slim 18K white gold band lined with fine micro-pave diamonds along the shoulders',
  'daily-wear-laboratory-grown-diamond-ring':
    '14K yellow gold dainty low-profile daily-wear diamond ring featuring 0.20 carat total weight of petite flush-set sparkling round laboratory-grown diamonds across a slim smooth polished 14K yellow gold band',
  'east-west-marquise-laboratory-grown-diamond-ring':
    '18K yellow gold modern solitaire ring featuring a 1.00 carat marquise-cut laboratory-grown diamond set horizontally east-west in refined V-tip prongs on a sleek plain polished 18K yellow gold band',
  'emerald-cut-halo-laboratory-grown-diamond-ring':
    '18K white gold engagement ring featuring a 1.50 carat rectangular step-cut emerald-cut laboratory-grown diamond framed by a crisp octagonal micro-pave diamond halo on a slender polished 18K white gold band',
  'emerald-solitaire-laboratory-grown-diamond-ring':
    'Pt 950 platinum solitaire engagement ring featuring a 1.20 carat rectangular step-cut emerald-cut laboratory-grown diamond held in four polished claw prongs on a clean plain platinum band with no halo',
  'marquise-east-west-laboratory-grown-diamond-ring':
    '18K rose gold modern solitaire ring featuring a 0.90 carat marquise-cut laboratory-grown diamond oriented horizontally east-west in a sleek warm rose gold half-bezel and prong gallery on a slender rose gold band',
  'oval-hidden-halo-laboratory-grown-diamond-ring':
    '18K yellow gold engagement ring photographed at an elevated three-quarter gallery angle to showcase a 1.50 carat elongated oval-cut laboratory-grown diamond above a delicate hidden micro-pave diamond halo tucked beneath the basket on a sleek 18K yellow gold band',
  'oval-solitaire-laboratory-grown-diamond-ring':
    '18K yellow gold classic solitaire engagement ring photographed from a clean front-top angle showcasing a 1.25 carat elongated oval-cut laboratory-grown diamond in four slender prongs on a plain polished 18K yellow gold band with no halo',
  'pear-three-stone-laboratory-grown-diamond-ring':
    '18K rose gold three-stone engagement ring featuring a 1.20 carat teardrop pear-cut centre laboratory-grown diamond flanked harmoniously by two smaller tapered pear side diamonds on a sleek polished 18K rose gold band',
  'petite-six-prong-laboratory-grown-diamond-ring':
    '14K white gold petite classic solitaire ring featuring a 0.90 carat round brilliant laboratory-grown diamond elevated in a refined six-prong crown setting on an ultra-slim polished 14K white gold band',
  'princess-channel-laboratory-grown-diamond-ring':
    '18K yellow gold engagement ring featuring a 1.00 carat crisp square princess-cut centre laboratory-grown diamond with clean channel-set square diamonds inlaid flush along both shoulders of a polished 18K yellow gold band',
  'radiant-cathedral-laboratory-grown-diamond-ring':
    'Pt 950 platinum cathedral engagement ring featuring a 1.40 carat rectangular crushed-ice radiant-cut laboratory-grown diamond lifted gracefully by sweeping architectural platinum cathedral shoulders',
  'round-laboratory-grown-diamond-band':
    '18K white gold 0.80 carat total weight anniversary diamond band featuring a continuous sparkling row of shared-prong round brilliant laboratory-grown diamonds across the top arc of a slim white gold band',
  'round-solitaire-laboratory-grown-diamond-ring':
    'Pt 950 platinum solitaire engagement ring photographed at a refined sculptural three-quarter profile angle showcasing a 1.00 carat round brilliant laboratory-grown diamond in a tapered tulip-gallery four-prong knife-edge platinum setting',
  'three-stone-laboratory-grown-diamond-ring':
    '18K white gold 1.75 carat total weight trilogy engagement ring featuring a prominent round brilliant centre laboratory-grown diamond flanked closely by two matched smaller round side diamonds in polished 18K white gold',
  'toi-et-moi-laboratory-grown-diamond-ring':
    '18K rose gold 1.60 carat total weight romantic Toi et Moi two-stone ring featuring a step-cut emerald diamond nestled gently beside a slightly angled teardrop pear-cut laboratory-grown diamond on a sleek polished 18K rose gold band',

  'custom-anniversary-laboratory-grown-diamond-ring':
    'bespoke fine jewellery atelier studio composition featuring a custom platinum five-stone laboratory-grown diamond anniversary ring resting beside two loose graded diamonds and refined brass jeweller callipers',
  'custom-anniversary-pendant-consultation':
    'bespoke fine jewellery atelier studio composition featuring a custom 18K yellow gold diamond solitaire pendant arranged beside two loose faceted laboratory-grown diamonds and minimalist archival sketch paper',
  'custom-earring-suite-consultation':
    'bespoke fine jewellery atelier studio composition featuring a coordinated 18K gold laboratory-grown diamond earring suite (classic studs and detachable pear drop jackets) alongside matched loose diamond pairs',
  'custom-engagement-ring':
    'bespoke fine jewellery atelier studio composition featuring a sculptural platinum solitaire engagement ring resting beside loose oval and round laboratory-grown diamonds and polished silver diamond tweezers',
  'custom-laboratory-grown-diamond-bridal-set':
    'bespoke fine jewellery atelier studio composition featuring a matched bridal ring set — a solitaire laboratory-grown diamond engagement ring nested flush with a curved micro-pave diamond wedding band in polished 18K white gold',
  'custom-laboratory-grown-diamond-engagement-ring':
    'bespoke fine jewellery atelier studio composition featuring a custom 18K yellow gold cathedral solitaire engagement ring resting beside a clean fine-line pencil ring profile sketch and a loose emerald-cut diamond',
  'custom-laboratory-grown-diamond-pendant':
    'bespoke fine jewellery atelier studio composition featuring a custom 18K white gold halo laboratory-grown diamond pendant arranged neatly beside a loose round diamond and a minimalist jeweller loupe',
  'custom-oval-engagement-ring-consultation':
    'bespoke fine jewellery atelier studio composition featuring a custom 18K yellow gold oval solitaire engagement ring resting beside two loose oval-cut laboratory-grown diamonds comparing carat proportions',
  'custom-tennis-bracelet-consultation':
    'bespoke fine jewellery atelier studio composition featuring a custom 18K yellow gold laboratory-grown diamond tennis bracelet curved gracefully beside a neat row of calibrated loose round diamonds',
};

export function inferMetalFamily(product) {
  const raw = `${product?.details?.metal || ''} ${product?.material || ''} ${product?.metalPurity || ''}`.toLowerCase();
  if (raw.includes('custom')) return 'custom';
  if (raw.includes('rose')) return 'rose';
  if (raw.includes('yellow')) return 'yellow';
  if (raw.includes('platinum') || raw.includes('white') || raw.includes('silver')) return 'white';
  return 'unknown';
}

export function inferCutFamily(product) {
  const raw = `${product?.details?.mainStone || ''} ${product?.name || ''} ${(product?.tags || []).join(' ')}`.toLowerCase();
  if (raw.includes('emerald')) return 'emerald';
  if (raw.includes('oval')) return 'oval';
  if (raw.includes('cushion')) return 'cushion';
  if (raw.includes('marquise')) return 'marquise';
  if (raw.includes('pear')) return 'pear';
  if (raw.includes('princess')) return 'princess';
  if (raw.includes('radiant')) return 'radiant';
  if (raw.includes('round')) return 'round';
  return 'general';
}

export function getRecommendedTargetMainImage(product) {
  const existingOwner = VERIFIED_ASSET_OWNERS[product?.mainImage];
  if (existingOwner && existingOwner.ownerId === product.id && existingOwner.role === 'main') {
    return product.mainImage;
  }
  return `/images/products/${product.id}-main.jpg`;
}

export function buildSupportingShotPlan(product) {
  const id = product.id;
  switch (product.category) {
    case 'rings':
      return [
        { path: `/images/products/${id}-profile.jpg`, shot: 'Side profile & gallery/prong height view' },
        { path: `/images/products/${id}-detail.jpg`, shot: 'Macro setting, crown, and shank craftsmanship close-up' },
        { path: `/images/products/${id}-hand.jpg`, shot: 'On-hand scale view showing natural finger proportion' },
        { path: `/images/products/${id}-top.jpg`, shot: 'Clean top-down three-quarter view showing oval stone outline and prong symmetry' },
        { path: `/images/products/${id}-lifestyle.jpg`, shot: 'Editorial lifestyle still life on softly folded ivory silk with the complete ring clearly visible' },
      ];
    case 'necklaces':
      return [
        { path: `/images/products/${id}-detail.jpg`, shot: 'Close-up of pendant setting, bail, and diamond facets' },
        { path: `/images/products/${id}-chain.jpg`, shot: 'Full chain drape and clasp/hallmark detail' },
        { path: `/images/products/${id}-model.jpg`, shot: 'On-neck scale shot with clean neutral styling' },
      ];
    case 'earrings':
      return [
        { path: `/images/products/${id}-profile.jpg`, shot: 'Side profile showing basket depth, hinge, or post/screw backing' },
        { path: `/images/products/${id}-detail.jpg`, shot: 'Macro stone and prong alignment detail' },
        { path: `/images/products/${id}-model.jpg`, shot: 'On-ear scale view showing wearable proportion' },
      ];
    case 'bracelets':
      return [
        { path: `/images/products/${id}-detail.jpg`, shot: 'Macro close-up of diamond links/settings and flexibility' },
        { path: `/images/products/${id}-clasp.jpg`, shot: 'Box clasp / hinge safety catch and hallmark finish' },
        { path: `/images/products/${id}-wrist.jpg`, shot: 'On-wrist scale shot showing drape and sizing' },
      ];
    default:
      return [
        { path: `/images/products/${id}-stones.jpg`, shot: 'Loose certified laboratory-grown diamond comparison beside setting sketch' },
        { path: `/images/products/${id}-detail.jpg`, shot: 'Craftsmanship & bespoke finish macro view' },
      ];
  }
}

export function buildStudioPrompt(product) {
  const subject =
    DESIGN_OVERRIDES[product.id] ||
    `${product?.details?.metal || product?.material || '18K gold'} ${product?.name || product.id} (${product?.style || product?.category}) featuring ${product?.details?.mainStone || 'laboratory-grown diamond'}`;

  return [
    `Macro luxury fine jewellery studio photograph showcasing ${subject}.`,
    `Centered on a ${STUDIO_STYLE_GUIDE.surface}.`,
    `${STUDIO_STYLE_GUIDE.lighting.charAt(0).toUpperCase()}${STUDIO_STYLE_GUIDE.lighting.slice(1)}.`,
    `Photorealistic editorial jewellery catalog photography, ${STUDIO_STYLE_GUIDE.framing}, ${STUDIO_STYLE_GUIDE.exclusions}.`,
  ].join(' ');
}

export function analyzeProductPhotography(product, mainImageUsageMap = new Map()) {
  const mainImage = product?.mainImage || '';
  const additionalImages = Array.isArray(product?.additionalImages) ? product.additionalImages : [];
  const ownerInfo = VERIFIED_ASSET_OWNERS[mainImage] || null;
  const sharedBy = mainImageUsageMap.get(mainImage) || [product.id];
  const mismatchReasons = [];

  if (!mainImage) {
    mismatchReasons.push('missing-main-image');
  } else {
    if (sharedBy.length > 1) {
      mismatchReasons.push(`reused-primary-across-${sharedBy.length}-products`);
    }

    if (ownerInfo) {
      if (ownerInfo.ownerId && ownerInfo.ownerId !== product.id) {
        mismatchReasons.push(`uses-asset-owned-by-${ownerInfo.ownerId}`);
      } else if (ownerInfo.ownerId === null) {
        mismatchReasons.push('uses-legacy-unassigned-asset');
      }

      if (product.category !== 'custom' && ownerInfo.category && ownerInfo.category !== product.category) {
        mismatchReasons.push(`category-mismatch:image-is-${ownerInfo.category}-but-product-is-${product.category}`);
      }

      const productMetal = inferMetalFamily(product);
      if (productMetal !== 'custom' && productMetal !== 'unknown' && ownerInfo.metalFamily && ownerInfo.metalFamily !== productMetal) {
        mismatchReasons.push(`metal-mismatch:image-is-${ownerInfo.metalFamily}-metal-but-product-is-${productMetal}`);
      }

      const productCut = inferCutFamily(product);
      if (
        product.category !== 'custom' &&
        productCut !== 'general' &&
        ownerInfo.cutFamily &&
        ownerInfo.cutFamily !== productCut &&
        ownerInfo.ownerId !== product.id
      ) {
        mismatchReasons.push(`cut-mismatch:image-is-${ownerInfo.cutFamily}-cut-but-product-is-${productCut}`);
      }
    }
  }

  const mismatchedGalleryImages = additionalImages.filter((imgPath) => {
    const info = VERIFIED_ASSET_OWNERS[imgPath];
    if (!info) return false;
    return info.ownerId !== product.id;
  });

  const isAuthenticOwner = Boolean(mainImage) && (!ownerInfo || ownerInfo.ownerId === product.id);
  const status = !isAuthenticOwner
    ? 'needs-unique-photo'
    : sharedBy.length === 1
      ? 'verified-unique'
      : 'authentic-owner-shared';

  return {
    id: product.id,
    name: product.name,
    category: product.category,
    style: product.style,
    metal: product?.details?.metal || product?.material || '',
    mainStone: product?.details?.mainStone || '',
    cut: product?.details?.cut || '',
    currentMainImage: mainImage,
    currentAdditionalImages: additionalImages,
    mismatchedGalleryImages,
    targetMainImage: getRecommendedTargetMainImage(product),
    status,
    mismatchReasons,
    studioPrompt: buildStudioPrompt(product),
    supportingShotPlan: buildSupportingShotPlan(product),
  };
}

export function buildCatalogPhotographyManifest(products) {
  const mainImageUsageMap = new Map();
  for (const product of products) {
    if (!product?.mainImage) continue;
    const list = mainImageUsageMap.get(product.mainImage) || [];
    list.push(product.id);
    mainImageUsageMap.set(product.mainImage, list);
  }

  const entries = products.map((product) => analyzeProductPhotography(product, mainImageUsageMap));
  const verifiedUniqueCount = entries.filter((e) => e.status === 'verified-unique').length;
  const authenticOwnerSharedCount = entries.filter((e) => e.status === 'authentic-owner-shared').length;
  const needsUniquePhotoCount = entries.filter((e) => e.status === 'needs-unique-photo').length;
  const categoryMismatchCount = entries.filter((e) =>
    e.mismatchReasons.some((r) => r.startsWith('category-mismatch:'))
  ).length;
  const metalMismatchCount = entries.filter((e) =>
    e.mismatchReasons.some((r) => r.startsWith('metal-mismatch:'))
  ).length;
  const cutMismatchCount = entries.filter((e) =>
    e.mismatchReasons.some((r) => r.startsWith('cut-mismatch:'))
  ).length;
  const mismatchedGalleryProductCount = entries.filter((e) => e.mismatchedGalleryImages.length > 0).length;

  return {
    schemaVersion: 1,
    styleGuide: STUDIO_STYLE_GUIDE,
    summary: {
      totalProducts: entries.length,
      distinctPrimaryImages: mainImageUsageMap.size,
      verifiedUniqueCount,
      authenticOwnerSharedCount,
      needsUniquePhotoCount,
      categoryMismatchCount,
      metalMismatchCount,
      cutMismatchCount,
      mismatchedGalleryProductCount,
    },
    products: entries,
  };
}
