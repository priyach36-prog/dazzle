#!/usr/bin/env node
/**
 * Dazzle Product Photography System CLI
 *
 * Modes:
 *   node scripts/generate-product-photos.mjs --manifest
 *     Audit all products in src/content/products/*.json and write:
 *       - docs/product-photography-manifest.json
 *       - docs/PRODUCT_PHOTOGRAPHY_MANIFEST.md
 *
 *   node scripts/generate-product-photos.mjs --generate [--id <id> | --category <cat> | --all]
 *       [--provider gemini|openai] [--model <model>] [--apply] [--overwrite] [--dry-run] [--limit <n>]
 *     Generate specification-accurate studio photographs for products needing unique imagery.
 *     Requires GEMINI_API_KEY (default provider: gemini) or OPENAI_API_KEY (provider: openai).
 *     With --apply, updates src/content/products/<id>.json, strips cross-product legacy gallery
 *     placeholders for updated products, refreshes the manifest, and runs npm run sync:products.
 *
 *   node scripts/generate-product-photos.mjs --import --dir <source-folder> [--apply] [--dry-run]
 *     Import real studio photographs named <product-id>-main.<ext> and supporting shots
 *     (<product-id>-detail.<ext>, <product-id>-profile.<ext>, <product-id>-model.<ext>, etc.)
 *     into public/images/products/, link them to src/content/products/<id>.json, and sync.
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  VERIFIED_ASSET_OWNERS,
  buildCatalogPhotographyManifest,
} from './lib/product-photo-specs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const productsDir = path.join(repoRoot, 'src', 'content', 'products');
const publicProductsDir = path.join(repoRoot, 'public', 'images', 'products');
const docsDir = path.join(repoRoot, 'docs');
const manifestJsonPath = path.join(docsDir, 'product-photography-manifest.json');
const manifestMdPath = path.join(docsDir, 'PRODUCT_PHOTOGRAPHY_MANIFEST.md');

const SUPPORTED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const GALLERY_SUFFIX_ORDER = ['detail', 'profile', 'chain', 'clasp', 'hand', 'wrist', 'model', 'stones', '2', '3', '4'];

function parseArgs(argv) {
  const args = {
    manifest: false,
    generate: false,
    portfolio: false,
    importMode: false,
    all: false,
    apply: false,
    overwrite: false,
    dryRun: false,
    ids: [],
    category: null,
    provider: null,
    model: null,
    dir: null,
    limit: Infinity,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--manifest') args.manifest = true;
    else if (token === '--generate') args.generate = true;
    else if (token === '--portfolio') args.portfolio = true;
    else if (token === '--import') args.importMode = true;
    else if (token === '--all') args.all = true;
    else if (token === '--apply') args.apply = true;
    else if (token === '--overwrite') args.overwrite = true;
    else if (token === '--dry-run') args.dryRun = true;
    else if (token === '--id' && argv[i + 1]) {
      args.ids.push(argv[++i]);
    } else if (token === '--category' && argv[i + 1]) {
      args.category = argv[++i];
    } else if (token === '--provider' && argv[i + 1]) {
      args.provider = argv[++i].toLowerCase();
    } else if (token === '--model' && argv[i + 1]) {
      args.model = argv[++i];
    } else if (token === '--dir' && argv[i + 1]) {
      args.dir = argv[++i];
    } else if (token === '--limit' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed > 0) args.limit = parsed;
    } else if (token === '--help' || token === '-h') {
      printUsage();
      process.exit(0);
    }
  }

  return args;
}

function printUsage() {
  console.log(`Dazzle Product Photography System

Usage:
  npm run photos:manifest
  node scripts/generate-product-photos.mjs --manifest
  node scripts/generate-product-photos.mjs --generate --category rings --apply
  node scripts/generate-product-photos.mjs --generate --id oval-solitaire-laboratory-grown-diamond-ring --portfolio --apply
  node scripts/generate-product-photos.mjs --generate --all --provider gemini --apply
  node scripts/generate-product-photos.mjs --import --dir ./incoming-photos --apply

Options:
  --manifest            Rebuild docs/product-photography-manifest.json and .md from product JSONs
  --generate            Generate a product-specific hero studio image
  --portfolio           Also generate labelled supporting views (profile, detail, and on-model/scale)
  --import              Import real studio photos from --dir (<product-id>-main.<ext>, etc.)
  --id <product-id>     Target a specific product ID (repeatable)
  --category <cat>      Target one category: rings, necklaces, bracelets, earrings, custom
  --all                 Target all products currently needing a unique primary photo
  --provider <name>     Image API provider: gemini (GEMINI_API_KEY) or openai (OPENAI_API_KEY)
  --model <name>        Override provider image model name
  --apply               Update src/content/products/*.json and run npm run sync:products
  --overwrite           Re-generate even if the target image file already exists
  --limit <n>           Limit number of products processed in one run
  --dry-run             Show planned actions without writing files or calling APIs
`);
}

function loadProducts() {
  const files = fs.readdirSync(productsDir).filter((f) => f.endsWith('.json')).sort();
  return files.map((file) => {
    const fullPath = path.join(productsDir, file);
    const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    return { file, fullPath, data };
  });
}

function renderManifestMarkdown(manifest) {
  const { summary, styleGuide, products } = manifest;
  const lines = [
    '# Dazzle Product Photography Manifest',
    '',
    'AUTO-GENERATED from `src/content/products/*.json` via `npm run photos:manifest`.',
    'Every photography prompt and target filename is derived directly from each product’s verified metal, stone, cut, and setting specifications—never arbitrary stock assignments.',
    '',
    '## Catalogue Photography Summary',
    '',
    '| Metric | Count |',
    '| --- | ---: |',
    `| Total products | ${summary.totalProducts} |`,
    `| Distinct primary images currently in use | ${summary.distinctPrimaryImages} |`,
    `| Verified unique primary photos | ${summary.verifiedUniqueCount} |`,
    `| Authentic primary owners (currently borrowed by other items) | ${summary.authenticOwnerSharedCount} |`,
    `| Products needing new unique primary photos | ${summary.needsUniquePhotoCount} |`,
    `| Products with category-mismatched primary photo | ${summary.categoryMismatchCount} |`,
    `| Products with metal-mismatched primary photo | ${summary.metalMismatchCount} |`,
    `| Products with cut-mismatched primary photo | ${summary.cutMismatchCount} |`,
    `| Products with mismatched reused gallery images | ${summary.mismatchedGalleryProductCount} |`,
    '',
    '## Shared Studio Direction',
    '',
    `- **Aspect Ratio / Resolution:** ${styleGuide.aspectRatio} (${styleGuide.recommendedResolution})`,
    `- **Surface:** ${styleGuide.surface}`,
    `- **Lighting:** ${styleGuide.lighting}`,
    `- **Framing:** ${styleGuide.framing}`,
    `- **Exclusions:** ${styleGuide.exclusions}`,
    '',
    '## Admin & Pipeline Workflow',
    '',
    '1. Generate specification-accurate photos in batch:',
    '   ```bash',
    '   GEMINI_API_KEY=... npm run photos:generate -- --generate --all --apply',
    '   # or by category:',
    '   GEMINI_API_KEY=... npm run photos:generate -- --generate --category earrings --apply',
    '   ```',
    '2. Or import real studio/jeweller photography dropped into a local folder (`<product-id>-main.jpg`, `<product-id>-detail.jpg`, etc.):',
    '   ```bash',
    '   npm run photos:import -- --dir ./studio-shoot --apply',
    '   ```',
    '3. Manage, review, or swap any product photo directly inside `/admin/` → **Products** (configured to browse and upload directly into `public/images/products/`).',
    '4. Validate before release:',
    '   ```bash',
    '   npm run check:all',
    '   ```',
    '',
  ];

  const categories = ['rings', 'necklaces', 'earrings', 'bracelets', 'custom'];
  for (const category of categories) {
    const group = products.filter((p) => p.category === category);
    if (group.length === 0) continue;

    lines.push(`## ${category.charAt(0).toUpperCase()}${category.slice(1)} (${group.length})`);
    lines.push('');
    lines.push('| Product ID | Metal & Stone Spec | Status | Current Main Image | Target Main Image | Flags |');
    lines.push('| --- | --- | --- | --- | --- | --- |');
    for (const p of group) {
      const spec = `${p.metal} · ${p.mainStone} (${p.style})`.replace(/\|/g, '/');
      const statusBadge =
        p.status === 'verified-unique'
          ? 'Verified'
          : p.status === 'authentic-owner-shared'
            ? 'Authentic Owner'
            : 'Needs Photo';
      const flags = p.mismatchReasons.length ? p.mismatchReasons.join(', ') : 'None';
      lines.push(
        `| \`${p.id}\` | ${spec} | ${statusBadge} | \`${p.currentMainImage}\` | \`${p.targetMainImage}\` | ${flags} |`
      );
    }
    lines.push('');
  }

  lines.push('## Product-Specific Studio Prompts');
  lines.push('');
  lines.push('Used automatically by `scripts/generate-product-photos.mjs --generate` or as a photographer shot brief:');
  lines.push('');
  for (const p of products) {
    if (p.status !== 'needs-unique-photo') continue;
    lines.push(`### \`${p.id}\` — ${p.name}`);
    lines.push(`- **Target File:** \`public${p.targetMainImage}\``);
    lines.push(`- **Specs:** ${p.metal} | ${p.mainStone} | Style: ${p.style}`);
    lines.push(`- **Prompt:** ${p.studioPrompt}`);
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

function writeManifest(records, dryRun = false) {
  const manifest = buildCatalogPhotographyManifest(records.map((r) => r.data));
  if (dryRun) {
    console.log('[dry-run] Would write manifest:', manifest.summary);
    return manifest;
  }
  fs.mkdirSync(docsDir, { recursive: true });
  fs.writeFileSync(manifestJsonPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  fs.writeFileSync(manifestMdPath, renderManifestMarkdown(manifest), 'utf8');
  console.log(`Wrote ${path.relative(repoRoot, manifestJsonPath)} and ${path.relative(repoRoot, manifestMdPath)}`);
  console.log(
    `Summary: ${manifest.summary.totalProducts} products | ${manifest.summary.distinctPrimaryImages} distinct primary images | ${manifest.summary.verifiedUniqueCount} verified unique | ${manifest.summary.authenticOwnerSharedCount} authentic owners | ${manifest.summary.needsUniquePhotoCount} need new photography`
  );
  return manifest;
}

function runSyncProducts() {
  const result = spawnSync(process.execPath, [path.join(repoRoot, 'scripts', 'sync-products.mjs')], {
    cwd: repoRoot,
    stdio: 'inherit',
  });
  if (result.status !== 0) {
    throw new Error('scripts/sync-products.mjs failed.');
  }
}

function cleanMismatchedGalleryImages(productId, existingGallery) {
  if (!Array.isArray(existingGallery)) return [];
  return existingGallery.filter((imgPath) => {
    const ownerInfo = VERIFIED_ASSET_OWNERS[imgPath];
    if (!ownerInfo) return true;
    return ownerInfo.ownerId === productId;
  });
}

async function generateWithGemini(prompt, modelName, referenceImage = null) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required for --provider gemini.');
  }

  const model = modelName || (
    referenceImage
      ? process.env.DAZZLE_GEMINI_REFERENCE_IMAGE_MODEL || 'gemini-2.5-flash-image'
      : process.env.DAZZLE_GEMINI_IMAGE_MODEL || 'imagen-3.0-generate-002'
  );

  if (referenceImage) {
    if (model.startsWith('imagen-')) {
      throw new Error('Reference-guided portfolio shots require a Gemini image-editing model, such as gemini-2.5-flash-image. Do not use Imagen text-only generation for supporting views.');
    }
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inlineData: { mimeType: referenceImage.mimeType || 'image/jpeg', data: referenceImage.buffer.toString('base64') } },
          ],
        }],
        generationConfig: { responseModalities: ['IMAGE'] },
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini reference-image API error (${response.status}): ${errText.slice(0, 400)}`);
    }
    const payload = await response.json();
    const parts = payload?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((part) => part?.inlineData?.data);
    if (!imagePart) throw new Error('Gemini reference-image response did not include an image.');
    const mime = imagePart.inlineData.mimeType || 'image/png';
    const ext = mime.includes('jpeg') || mime.includes('jpg') ? '.jpg' : mime.includes('webp') ? '.webp' : '.png';
    return { buffer: Buffer.from(imagePart.inlineData.data, 'base64'), ext };
  }

  if (model.startsWith('imagen-')) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:predict?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [{ prompt }],
        parameters: {
          sampleCount: 1,
          aspectRatio: '1:1',
          outputOptions: { mimeType: 'image/jpeg', compressionQuality: 90 },
        },
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini Imagen API error (${response.status}): ${errText.slice(0, 400)}`);
    }
    const payload = await response.json();
    const b64 = payload?.predictions?.[0]?.bytesBase64Encoded;
    if (!b64) throw new Error('Gemini Imagen response did not contain image bytes.');
    return { buffer: Buffer.from(b64, 'base64'), ext: '.jpg' };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ['IMAGE'] },
    }),
  });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini generateContent image API error (${response.status}): ${errText.slice(0, 400)}`);
  }
  const payload = await response.json();
  const parts = payload?.candidates?.[0]?.content?.parts || [];
  const imagePart = parts.find((part) => part?.inlineData?.data);
  if (!imagePart) throw new Error('Gemini response did not include an inline image part.');
  const mime = imagePart.inlineData.mimeType || 'image/png';
  const ext = mime.includes('jpeg') || mime.includes('jpg') ? '.jpg' : mime.includes('webp') ? '.webp' : '.png';
  return { buffer: Buffer.from(imagePart.inlineData.data, 'base64'), ext };
}

async function generateWithOpenAI(prompt, modelName, referenceImage = null) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY environment variable is required for --provider openai.');
  }

  const model = modelName || process.env.DAZZLE_OPENAI_IMAGE_MODEL || 'gpt-image-1';
  let response;

  if (referenceImage) {
    const form = new FormData();
    form.append('model', model);
    form.append('prompt', prompt);
    form.append('size', '1024x1024');
    form.append('quality', 'high');
    form.append('output_format', 'jpeg');
    form.append('image', new Blob([referenceImage.buffer], { type: referenceImage.mimeType || 'image/jpeg' }), 'product-reference.jpg');
    response = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
  } else {
    response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        prompt,
        size: '1024x1024',
        quality: 'high',
        output_format: 'jpeg',
      }),
    });
  }

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI Images API error (${response.status}): ${errText.slice(0, 400)}`);
  }
  const payload = await response.json();
  const b64 = payload?.data?.[0]?.b64_json;
  if (!b64) throw new Error('OpenAI Images API response did not contain b64_json.');
  return { buffer: Buffer.from(b64, 'base64'), ext: '.jpg' };
}

function getPortfolioViewLabel(suffix) {
  const labels = {
    detail: 'Diamond & setting detail',
    profile: 'Side profile',
    chain: 'Chain & pendant detail',
    clasp: 'Clasp & hallmark detail',
    hand: 'On-hand scale',
    wrist: 'On-wrist scale',
    model: 'On-model view',
    stones: 'Stone comparison',
    top: 'Top-down three-quarter view',
    lifestyle: 'Editorial lifestyle view',
  };
  return labels[suffix] || `Additional view ${suffix}`;
}

async function runGenerateMode(args, records) {
  const manifest = buildCatalogPhotographyManifest(records.map((r) => r.data));
  const recordById = new Map(records.map((r) => [r.data.id, r]));

  let targets = manifest.products;
  if (args.ids.length > 0) {
    const wanted = new Set(args.ids);
    targets = targets.filter((p) => wanted.has(p.id));
  } else if (args.category) {
    targets = targets.filter((p) => p.category === args.category && (args.overwrite || args.portfolio || p.status === 'needs-unique-photo'));
  } else if (args.all) {
    targets = targets.filter((p) => args.overwrite || args.portfolio || p.status === 'needs-unique-photo');
  } else {
    throw new Error('Specify --id <product-id>, --category <category>, or --all when using --generate.');
  }

  if (Number.isFinite(args.limit)) targets = targets.slice(0, args.limit);
  if (targets.length === 0) {
    console.log('No matching products need image generation.');
    return;
  }

  const provider =
    args.provider ||
    (process.env.GEMINI_API_KEY ? 'gemini' : process.env.OPENAI_API_KEY ? 'openai' : 'gemini');

  console.log(`Preparing ${targets.length} product portfolio(s) via provider '${provider}'...`);
  fs.mkdirSync(publicProductsDir, { recursive: true });
  let updatedAnyJson = false;

  for (const target of targets) {
    const record = recordById.get(target.id);
    const targetPublicPath = target.targetMainImage;
    const defaultDiskPath = path.join(repoRoot, 'public', targetPublicPath.replace(/^\//, ''));
    const mainAlreadyExists = fs.existsSync(defaultDiskPath);
    const shouldGenerateMain = args.overwrite || !mainAlreadyExists;
    const existingPortfolio = Array.isArray(record?.data.imagePortfolio) ? record.data.imagePortfolio : [];
    const supportingPlan = target.supportingShotPlan || [];
    const existingLabels = new Set(existingPortfolio.map((view) => view?.label).filter(Boolean));
    const shotsToGenerate = supportingPlan.filter((shot) => {
      const suffix = path.basename(shot.path, path.extname(shot.path)).slice(target.id.length + 1);
      return args.overwrite || !existingLabels.has(getPortfolioViewLabel(suffix));
    });
    const shouldGeneratePortfolio = args.portfolio && shotsToGenerate.length > 0;

    if (!shouldGenerateMain && !shouldGeneratePortfolio) {
      console.log(`Skipping ${target.id}: hero and labelled portfolio are already present (use --overwrite to regenerate).`);
      continue;
    }

    if (args.dryRun) {
      console.log(`\\n[dry-run] ${target.id} (${target.category})`);
      console.log(`  Hero: ${shouldGenerateMain ? targetPublicPath : 'reuse existing ' + targetPublicPath}`);
      if (shouldGeneratePortfolio) {
        for (const shot of shotsToGenerate) console.log(`  Portfolio: ${shot.path} — ${shot.shot}`);
      }
      continue;
    }

    let finalMainPath = targetPublicPath;
    if (shouldGenerateMain) {
      console.log(`Generating hero image for ${target.id}...`);
      const generated =
        provider === 'openai'
          ? await generateWithOpenAI(target.studioPrompt, args.model)
          : await generateWithGemini(target.studioPrompt, args.model);
      const finalFilename = `${target.id}-main${generated.ext}`;
      finalMainPath = `/images/products/${finalFilename}`;
      fs.writeFileSync(path.join(publicProductsDir, finalFilename), generated.buffer);
      console.log(`  Saved public/images/products/${finalFilename} (${Math.round(generated.buffer.length / 1024)} KB)`);
    } else {
      console.log(`Reusing existing hero image for ${target.id}; generating supporting portfolio views.`);
    }

    const generatedPortfolio = [];
    if (shouldGeneratePortfolio) {
      for (const shot of shotsToGenerate) {
        const label = getPortfolioViewLabel(path.basename(shot.path, path.extname(shot.path)).slice(target.id.length + 1));
        const supportingPrompt = [
          target.studioPrompt,
          `Create a supporting portfolio photograph labelled "${label}": ${shot.shot}.`,
          'This must depict the exact same physical jewellery piece as the hero image. Keep identical metal colour, diamond shape and count, stone proportions, prong/basket construction, setting, chain or band geometry, and all design details. Change only the camera angle, crop, or styling required for this view.',
          'Photorealistic premium jewellery e-commerce photography, no text, no watermark, no extra stones, no altered design, no duplicated jewellery.',
        ].join(' ');
        console.log(`  Generating ${label.toLowerCase()}...`);
        const referencePath = path.join(repoRoot, 'public', finalMainPath.replace(/^\//, ''));
        if (!fs.existsSync(referencePath)) {
          throw new Error(`Cannot create a consistent ${label} for ${target.id}: hero reference image is missing at ${referencePath}.`);
        }
        const referenceImage = {
          buffer: fs.readFileSync(referencePath),
          mimeType: path.extname(referencePath).toLowerCase() === '.png' ? 'image/png' : path.extname(referencePath).toLowerCase() === '.webp' ? 'image/webp' : 'image/jpeg',
        };
        const generated =
          provider === 'openai'
            ? await generateWithOpenAI(supportingPrompt, args.model, referenceImage)
            : await generateWithGemini(supportingPrompt, args.model, referenceImage);
        const suffix = path.basename(shot.path, path.extname(shot.path)).slice(target.id.length + 1);
        const filename = `${target.id}-${suffix}${generated.ext}`;
        const publicPath = `/images/products/${filename}`;
        fs.writeFileSync(path.join(publicProductsDir, filename), generated.buffer);
        generatedPortfolio.push({
          label,
          image: publicPath,
          altText: `${target.name} — ${label}`,
          caption: shot.shot,
        });
        console.log(`    Saved public/images/products/${filename}`);
      }
    }

    if (args.apply && record) {
      if (shouldGenerateMain) record.data.mainImage = finalMainPath;
      record.data.additionalImages = cleanMismatchedGalleryImages(target.id, record.data.additionalImages);
      if (generatedPortfolio.length > 0) {
        const existing = Array.isArray(record.data.imagePortfolio) ? record.data.imagePortfolio : [];
        const generatedPaths = new Set(generatedPortfolio.map((view) => view.image));
        record.data.imagePortfolio = [
          ...existing.filter((view) => view && view.image && !generatedPaths.has(view.image)),
          ...generatedPortfolio,
        ];
      }
      fs.writeFileSync(record.fullPath, `${JSON.stringify(record.data, null, 2)}\\n`, 'utf8');
      updatedAnyJson = true;
      console.log(`  Updated ${path.relative(repoRoot, record.fullPath)} with ${generatedPortfolio.length} portfolio view(s).`);
    }
  }

  if (updatedAnyJson && !args.dryRun) {
    runSyncProducts();
    writeManifest(loadProducts(), false);
  }
}

function runImportMode(args, records) {
  if (!args.dir) {
    throw new Error('--import requires --dir <source-folder>.');
  }
  const sourceDir = path.resolve(args.dir);
  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Import directory does not exist: ${sourceDir}`);
  }

  const recordById = new Map(records.map((r) => [r.data.id, r]));
  const productIdsDesc = [...recordById.keys()].sort((a, b) => b.length - a.length);
  const incomingFiles = fs
    .readdirSync(sourceDir)
    .filter((file) => SUPPORTED_IMAGE_EXTS.has(path.extname(file).toLowerCase()))
    .sort();

  const grouped = new Map();
  const unmatched = [];

  for (const filename of incomingFiles) {
    const ext = path.extname(filename).toLowerCase();
    const base = path.basename(filename, ext).toLowerCase();
    const matchedId = productIdsDesc.find((id) => base === id || base.startsWith(`${id}-`));

    if (!matchedId) {
      unmatched.push(filename);
      continue;
    }

    const suffix = base === matchedId ? 'main' : base.slice(matchedId.length + 1);
    const entry = grouped.get(matchedId) || { main: null, gallery: [] };
    if (suffix === 'main' || suffix === '1') {
      entry.main = { filename, ext, suffix };
    } else {
      entry.gallery.push({ filename, ext, suffix });
    }
    grouped.set(matchedId, entry);
  }

  if (unmatched.length > 0) {
    console.warn(`Skipped ${unmatched.length} file(s) that did not match any product ID prefix: ${unmatched.join(', ')}`);
  }

  if (grouped.size === 0) {
    console.log('No matching product image files found in import directory.');
    return;
  }

  fs.mkdirSync(publicProductsDir, { recursive: true });
  let updatedAnyJson = false;

  for (const [productId, assets] of grouped.entries()) {
    const record = recordById.get(productId);
    assets.gallery.sort((a, b) => {
      const ai = GALLERY_SUFFIX_ORDER.indexOf(a.suffix);
      const bi = GALLERY_SUFFIX_ORDER.indexOf(b.suffix);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi) || a.suffix.localeCompare(b.suffix);
    });

    const copiedMain = assets.main ? `/images/products/${productId}-main${assets.main.ext}` : null;
    const copiedGallery = assets.gallery.map((g) => `/images/products/${productId}-${g.suffix}${g.ext}`);

    if (args.dryRun) {
      console.log(`[dry-run] Import ${productId}: main=${copiedMain || '(unchanged)'}, gallery=[${copiedGallery.join(', ')}]`);
      continue;
    }

    if (assets.main) {
      fs.copyFileSync(
        path.join(sourceDir, assets.main.filename),
        path.join(publicProductsDir, `${productId}-main${assets.main.ext}`)
      );
    }

    for (const g of assets.gallery) {
      fs.copyFileSync(
        path.join(sourceDir, g.filename),
        path.join(publicProductsDir, `${productId}-${g.suffix}${g.ext}`)
      );
    }

    if (args.apply) {
      if (copiedMain) {
        record.data.mainImage = copiedMain;
      }
      const cleanExisting = cleanMismatchedGalleryImages(productId, record.data.additionalImages);
      const importedPortfolio = assets.gallery.map((asset) => {
        const label = getPortfolioViewLabel(asset.suffix);
        return {
          label,
          image: `/images/products/${productId}-${asset.suffix}${asset.ext}`,
          altText: `${record.data.name} — ${label}`,
          caption: label,
        };
      });
      const importedPaths = new Set(importedPortfolio.map((view) => view.image));
      const existingPortfolio = Array.isArray(record.data.imagePortfolio) ? record.data.imagePortfolio : [];
      record.data.imagePortfolio = [
        ...existingPortfolio.filter((view) => view && view.image && !importedPaths.has(view.image)),
        ...importedPortfolio,
      ];
      record.data.additionalImages = cleanExisting.filter((imagePath) => imagePath !== record.data.mainImage);
      fs.writeFileSync(record.fullPath, `${JSON.stringify(record.data, null, 2)}\n`, 'utf8');
      updatedAnyJson = true;
      console.log(`Imported & linked ${productId}: main=${record.data.mainImage} (${record.data.imagePortfolio.length} labelled portfolio views)`);
    } else {
      console.log(`Copied files for ${productId} (pass --apply to update JSON and sync catalogue).`);
    }
  }

  if (updatedAnyJson && !args.dryRun) {
    runSyncProducts();
    writeManifest(loadProducts(), false);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const records = loadProducts();

  if (!args.manifest && !args.generate && !args.importMode) {
    printUsage();
    process.exit(0);
  }

  if (args.manifest) {
    writeManifest(records, args.dryRun);
  }

  if (args.generate) {
    await runGenerateMode(args, records);
  }

  if (args.importMode) {
    runImportMode(args, records);
  }
}

main().catch((error) => {
  console.error(`Product photography CLI error: ${error.message}`);
  process.exit(1);
});
