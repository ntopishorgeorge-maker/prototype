import { useCallback, useEffect, useState } from 'react';
import { getAll, getMeta, importRecords, putMany, removeMany } from '../lib/db';
import { createSamples } from '../lib/samples';

const newest = (list) => [...list].sort((a, b) => b.createdAt - a.createdAt);

let startup;
// A shared promise prevents duplicate seeding under React StrictMode.
function initialize() {
  if (!startup) {
    startup = (async () => {
      const [seeded, existing] = await Promise.all([getMeta('seeded'), getAll('garments')]);
      if (!seeded && !existing.length) {
        await importRecords({ garments: createSamples(), outfits: [] });
      }
    })().catch((error) => {
      startup = null;
      throw error;
    });
  }
  return startup;
}

export function useWardrobe() {
  const [garments, setGarments] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [status, setStatus] = useState('loading');

  const refresh = useCallback(async () => {
    const [g, o] = await Promise.all([getAll('garments'), getAll('outfits')]);
    setGarments(newest(g));
    setOutfits(newest(o));
  }, []);

  useEffect(() => {
    let alive = true;
    initialize()
      .then(refresh)
      .then(() => alive && setStatus('ready'))
      .catch(() => alive && setStatus('error'));
    return () => { alive = false; };
  }, [refresh]);

  // Persist first so the screen never claims an unsuccessful save.
  const saveGarment = async (g) => { await putMany('garments', [g]); await refresh(); };
  const removeGarment = async (id) => { await removeMany('garments', [id]); await refresh(); };
  const clearSamples = async () => {
    await removeMany('garments', garments.filter((g) => g.sample).map((g) => g.id));
    await refresh();
  };
  const saveOutfit = async (o) => { await putMany('outfits', [o]); await refresh(); };
  const removeOutfit = async (id) => { await removeMany('outfits', [id]); await refresh(); };
  const wear = async (ids) => {
    const worn = garments
      .filter((g) => ids.includes(g.id))
      .map((g) => ({ ...g, worn: g.worn + 1 }));
    await putMany('garments', worn);
    await refresh();
  };
  const restore = async (data, replace) => {
    await importRecords(data, replace);
    await refresh();
  };

  return {
    garments, outfits, status, saveGarment, removeGarment, clearSamples,
    saveOutfit, removeOutfit, wear, restore,
  };
}
