import { coreGuides } from './knowledge/coreGuides.js';
import { jewelleryGuides } from './knowledge/jewelleryGuides.js';
import { localAndStandaloneGuides } from './knowledge/localAndStandaloneGuides.js';

export const seoPages = {
  ...coreGuides,
  ...jewelleryGuides,
  ...localAndStandaloneGuides,
};

export const seoPageList = Object.values(seoPages);
