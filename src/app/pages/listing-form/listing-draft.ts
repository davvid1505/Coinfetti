import { DOCUMENT, inject, Injectable } from '@angular/core';
import { parseGrade } from '../../core/utils';
import { Grade, Metal } from '../../core/models';

export interface ListingFormValue {
  basics: { title: string; country: string; year: string; denomination: string };
  metal: { metal: Metal; purity: string; mass: string; grade: Grade | null };
  photos: { obverse: string; reverse: string };
  price: { price: string; description: string };
}

export interface ListingDraft {
  step: number;
  value: ListingFormValue;
}

const STORAGE_PREFIX = 'coinfetti-listing-draft';

@Injectable({ providedIn: 'root' })
export class ListingDraftStorage {
  private storage = inject(DOCUMENT).defaultView?.localStorage;

  load(owner: string): ListingDraft | null {
    try {
      const raw = this.storage?.getItem(key(owner));
      return raw ? parseDraft(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }

  save(owner: string, draft: ListingDraft): void {
    try {
      this.storage?.setItem(key(owner), JSON.stringify(draft));
    } catch {}
  }

  clear(owner: string): void {
    try {
      this.storage?.removeItem(key(owner));
    } catch {}
  }
}

function key(owner: string): string {
  return `${STORAGE_PREFIX}:${owner}`;
}

function parseDraft(data: any): ListingDraft | null {
  const value = data?.value;
  if (!value) {
    return null;
  }

  let step = Number(data.step);
  if (!Number.isInteger(step) || step < 0 || step > 3) {
    step = 0;
  }
  let metal: Metal = 'AU';
  if (value.metal?.metal === 'AG' || value.metal?.metal === 'CU') {
    metal = value.metal.metal;
  }

  return {
    step: step,
    value: {
      basics: {
        title: text(value.basics?.title),
        country: text(value.basics?.country),
        year: text(value.basics?.year),
        denomination: text(value.basics?.denomination),
      },
      metal: {
        metal: metal,
        purity: text(value.metal?.purity),
        mass: text(value.metal?.mass),
        grade: parseGrade(value.metal?.grade),
      },
      photos: { obverse: text(value.photos?.obverse), reverse: text(value.photos?.reverse) },
      price: { price: text(value.price?.price), description: text(value.price?.description) },
    },
  };
}

function text(value: unknown) {
  return typeof value === 'string' ? value : '';
}
