#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { jewelryItems } from '../src/data/jewelry.js';
import { buildCatalogPhotographyManifest } from './lib/product-photo-specs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const publicDir = path.join(repoRoot, 'public');
const strictMode = process.argv.includes('--strict');

const errors = [];
const warnings = [];
const passes = [];

function addError(message) {
  errors.push(message);
}

function addWarning(message) {
  warnings.push(message);
}

function addPass(message) {
  passes.push(message);
}

function normalizePublicPath(assetPath) {
  if (typeof assetPath !== 'string' || !assetPath.startsWith('/')) return null;
  return path.join(publicDir, assetPath.replace(/^\//, ''));
}

function checkAssetExists(assetPath, context) {
  const fullPath = normalizePublicPath(assetPath);
  if (!fullPath) {
    addError(`${context}: asset path must start with '/': ${assetPath}`);
    return false;
  }

  if (!fs.existsSync(fullPath)) {
    addError(`${context}: missing asset ${assetPath}`);
    return false;
  }

  const stat = fs.statSync(fullPath);
  if (!stat.isFile() || stat.size === 0) {
    addError(`${context}: asset ${assetPath} is empty or not a regular file`);
    return false;
  }

  return true;
}

function addUsage(usageMap, assetPath, itemId, field) {
  if (typeof assetPath !== 'string' || !assetPath.trim()) return;
  const usage = usageMap.get(assetPath) || [];
  usage.push({ itemId, field });
  usageMap.set(assetPath, usage);
}

function checkRepeatedImageUsage(imageUsageByPath) {
  imageUsageByPath.forEach((usages, assetPath) => {
    const itemIds = [...new Set(usages.map((usage) => usage.itemId))];
    if (itemIds.length <= 1) return;

    const fieldSummary = usages
      .map((usage) => `${usage.itemId}.${usage.field}`)
      .join(', ');

    addWarning(`Asset ${assetPath} is reused across multiple products (${fieldSummary}). Confirm this is intentional before launch.`);
  });
}

function checkProductMedia() {
  if (!Array.isArray(jewelryItems) || jewelryItems.length === 0) {
    addError('jewelryItems must be a non-empty array.');
    return;
  }

  const imageUsageByPath = new Map();

  jewelryItems.forEach((item, index) => {
    const itemId = item?.id || `item[${index}]`;
    const images = [];

    if (item?.mainImage) {
      checkAssetExists(item.mainImage, `${itemId}.mainImage`);
      addUsage(imageUsageByPath, item.mainImage, itemId, 'mainImage');
      images.push(item.mainImage);
    } else {
      addError(`${itemId}: mainImage is required.`);
    }

    if (!Array.isArray(item?.additionalImages)) {
      addWarning(`${itemId}: additionalImages should be an array.`);
    } else {
      item.additionalImages.forEach((imagePath, imageIndex) => {
        checkAssetExists(imagePath, `${itemId}.additionalImages[${imageIndex}]`);
        addUsage(imageUsageByPath, imagePath, itemId, `additionalImages[${imageIndex}]`);
        images.push(imagePath);
      });
    }

    if (item?.imagePortfolio !== undefined && !Array.isArray(item.imagePortfolio)) {
      addError(`${itemId}: imagePortfolio must be an array.`);
    } else {
      (item.imagePortfolio || []).forEach((view, viewIndex) => {
        const field = `imagePortfolio[${viewIndex}]`;
        if (!view || typeof view !== 'object' || !view.image || !view.label) {
          addError(`${itemId}.${field} must include both image and label.`);
          return;
        }
        checkAssetExists(view.image, `${itemId}.${field}.image`);
        addUsage(imageUsageByPath, view.image, itemId, `${field}.image`);
        images.push(view.image);
      });
    }

    if (images.length < 4) {
      addWarning(`${itemId}: product portfolio has only ${images.length} image(s); aim for at least four distinct views (hero, profile, detail, and on-model/lifestyle).`);
    }
    const uniqueImages = new Set(images);
    if (uniqueImages.size !== images.length) {
      addWarning(`${itemId}: product media list contains duplicate image paths.`);
    }
  });

  checkRepeatedImageUsage(imageUsageByPath);

  const manifest = buildCatalogPhotographyManifest(jewelryItems);
  const { summary } = manifest;
  if (summary.needsUniquePhotoCount > 0) {
    addWarning(
      `Photography coverage: ${summary.distinctPrimaryImages} distinct primary images across ${summary.totalProducts} products (${summary.verifiedUniqueCount} verified unique, ${summary.authenticOwnerSharedCount} authentic primary owners currently shared, ${summary.needsUniquePhotoCount} need new product-specific photography; ${summary.categoryMismatchCount} category mismatches, ${summary.metalMismatchCount} metal mismatches, ${summary.cutMismatchCount} cut mismatches). Run 'npm run photos:manifest' for the spec-matched shot list.`
    );
  } else {
    addPass(`Photography coverage: all ${summary.totalProducts} products have verified unique primary images.`);
  }

  addPass(`Checked product media for ${jewelryItems.length} products.`);
}

function printSection(title, entries, symbol) {
  if (entries.length === 0) return;
  console.log(`\n${title}`);
  entries.forEach((entry) => console.log(`${symbol} ${entry}`));
}


function checkCatalogConsistency() {
  const productsByName = new Map();

  jewelryItems.forEach((item) => {
    const itemId = item?.id || 'unknown-product';
    const normalizedName = String(item?.name || '').trim().toLocaleLowerCase();
    if (normalizedName) {
      const matches = productsByName.get(normalizedName) || [];
      matches.push(itemId);
      productsByName.set(normalizedName, matches);
    }

    const description = String(item?.description || '');
    const repeatedPhrase = description.match(/\b([a-z]+)\s+\1\b/gi);
    if (repeatedPhrase) {
      addWarning(`${itemId}: repeated word in description (${[...new Set(repeatedPhrase.map((phrase) => phrase.toLowerCase()))].join(', ')}).`);
    }

    const metalDetails = String(item?.details?.metal || '');
    if (/\b14K\s+or\s+18K\b/i.test(description) && /\b(?:14K|18K)\b/i.test(metalDetails) && !/custom|client-selected/i.test(metalDetails)) {
      addWarning(`${itemId}: description says “14K or 18K” but details.metal specifies “${metalDetails}”. Confirm which statement is correct.`);
    }
  });

  productsByName.forEach((itemIds, normalizedName) => {
    if (itemIds.length > 1) {
      addWarning(`Duplicate product name “${normalizedName}” is used by: ${itemIds.join(', ')}.`);
    }
  });

  addPass('Checked product names and descriptions for duplicate titles, repeated words, and a common metal-specification conflict.');
}

checkProductMedia();
checkCatalogConsistency();

console.log('\nDazzle product media audit');
printSection('Passes', passes, '✓');
printSection('Warnings', warnings, '⚠');
printSection('Errors', errors, '✗');

const shouldFail = errors.length > 0 || (strictMode && warnings.length > 0);

if (shouldFail) {
  console.log(`\nProduct media audit failed${strictMode ? ' in strict mode' : ''}.`);
  process.exit(1);
}

console.log('\nProduct media audit completed.');
