import { 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc, 
  query, 
  orderBy, 
  getDoc,
  writeBatch,
  enableIndexedDbPersistence
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { STORAGE_KEYS, SEED_COURSES, SEED_TESTIMONIALS, SEED_LANDING_SECTIONS, SEED_ADS, SEED_ABOUT_SECTIONS, SEED_JOB_OPENINGS } from '../constants';

const KEY_MAP: Record<string, string> = {};
const CACHE: Record<string, any> = {};

// Enable offline persistence for better offline/slow network performance
try {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
    } else if (err.code === 'unimplemented') {
      console.warn('The current browser doesn\'t support all of the features required to enable persistence');
    }
  });
} catch (e) {
  console.warn('Persistence already enabled or failed');
}

export const storage = {
  get: async <T>(key: string, forceRefresh = false): Promise<T[]> => {
    if (CACHE[key] && !forceRefresh) {
      return CACHE[key];
    }

    const colName = key;
    try {
      const q = query(collection(db, colName));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as T));
      CACHE[key] = data;
      return data;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, colName);
      return CACHE[key] || [];
    }
  },

  set: async <T>(key: string, value: T[]) => {
    const colName = key;
    try {
      const batch = writeBatch(db);
      for (const item of value) {
        const id = (item as any).id || Date.now().toString();
        const docRef = doc(db, colName, id);
        batch.set(docRef, item);
      }
      await batch.commit();
      CACHE[key] = value;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, colName);
    }
  },

  // Added specialized methods for better performance
  saveItem: async <T>(key: string, id: string, data: T) => {
    const colName = key;
    try {
      await setDoc(doc(db, colName, id), data);
      // Invalidate cache
      delete CACHE[key];
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${colName}/${id}`);
    }
  },

  deleteItem: async (key: string, id: string) => {
    const colName = key;
    try {
      await deleteDoc(doc(db, colName, id));
      // Invalidate cache
      delete CACHE[key];
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${colName}/${id}`);
    }
  },

  getSettings: async (key: string, forceRefresh = false) => {
    const cacheKey = `settings_${key}`;
    if (CACHE[cacheKey] && !forceRefresh) {
      return CACHE[cacheKey];
    }

    try {
      const docSnap = await getDoc(doc(db, 'settings', key));
      const data = docSnap.exists() ? docSnap.data() : null;
      CACHE[cacheKey] = data;
      return data;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `settings/${key}`);
      return CACHE[cacheKey] || null;
    }
  },

  saveSettings: async (key: string, data: any) => {
    try {
      await setDoc(doc(db, 'settings', key), data);
      CACHE[`settings_${key}`] = data;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `settings/${key}`);
    }
  },

  init: async () => {
    // Listener for auth state changes to seed data when an admin logs in
    import('firebase/auth').then(({ onAuthStateChanged }) => {
      onAuthStateChanged(auth, async (user) => {
        if (user) {
          try {
            // Check if we need to seed
            const [courses, sections, aboutSections] = await Promise.all([
              storage.get(STORAGE_KEYS.COURSES),
              storage.get(STORAGE_KEYS.LANDING_SECTIONS),
              storage.get(STORAGE_KEYS.ABOUT_SECTIONS)
            ]);

            if (courses.length === 0 || sections.length === 0 || aboutSections.length === 0) {
              console.log("Empty database or missing sections detected. Seeding initial data...");
              
              // Seed admin status for the current user (if we have access to write it)
              if (user.uid) {
                await storage.saveItem('admins', user.uid, { 
                  email: user.email, 
                  role: 'admin', 
                  lastLogin: new Date().toISOString() 
                });
              }

              // Seed everything that is empty
              if (courses.length === 0) {
                for (const c of SEED_COURSES) await storage.saveItem(STORAGE_KEYS.COURSES, c.id, c);
              }
              
              if (sections.length === 0) {
                for (const s of SEED_LANDING_SECTIONS) await storage.saveItem(STORAGE_KEYS.LANDING_SECTIONS, s.id, s);
              }
              
              if (aboutSections.length === 0) {
                for (const s of SEED_ABOUT_SECTIONS) await storage.saveItem(STORAGE_KEYS.ABOUT_SECTIONS, s.id, s);
              }

              // Check and seed settings
              const liveSession = await storage.getSettings(STORAGE_KEYS.LIVE_SESSION);
              if (!liveSession) {
                await storage.saveSettings(STORAGE_KEYS.LIVE_SESSION, {
                  active: false,
                  title: "Nifty 50 & Forex Live Analysis",
                  link: "https://zoom.us/join"
                });
              }

              // Always seed these if missing
              const testimonials = await storage.get(STORAGE_KEYS.TESTIMONIALS);
              if (testimonials.length === 0) {
                for (const t of SEED_TESTIMONIALS) await storage.saveItem(STORAGE_KEYS.TESTIMONIALS, t.id, t);
              }

              const ads = await storage.get(STORAGE_KEYS.ADS);
              if (ads.length === 0) {
                for (const a of SEED_ADS) await storage.saveItem(STORAGE_KEYS.ADS, a.id, a);
              }

              const jobs = await storage.get(STORAGE_KEYS.JOB_OPENINGS);
              if (jobs.length === 0) {
                for (const j of SEED_JOB_OPENINGS) await storage.saveItem(STORAGE_KEYS.JOB_OPENINGS, j.id, j);
              }

              console.log("Seeding complete.");
              // Reload page to reflect changes if we are on home
              if (window.location.pathname === '/') {
                window.location.reload();
              }
            }
          } catch (error) {
            console.error("Auto-seeding check failed:", error);
          }
        }
      });
    });

    // Initial check (for when user is already logged in or session persists)
    try {
      if (auth.currentUser) {
        const [sections, aboutSections, courses] = await Promise.all([
          storage.get(STORAGE_KEYS.LANDING_SECTIONS),
          storage.get(STORAGE_KEYS.ABOUT_SECTIONS),
          storage.get(STORAGE_KEYS.COURSES)
        ]);

        if (sections.length === 0 || aboutSections.length === 0 || courses.length === 0) {
          console.log("Current user detected with empty database/sections. Seeding...");
          
          // Try to set admin for current user if it doesn't exist
          try {
            await storage.saveItem('admins', auth.currentUser.uid, { 
              email: auth.currentUser.email, 
              role: 'admin',
              lastLogin: new Date().toISOString()
            });
          } catch (ae) { /* maybe permissions aren't set yet */ }

          if (sections.length === 0) {
            for (const s of SEED_LANDING_SECTIONS) await storage.saveItem(STORAGE_KEYS.LANDING_SECTIONS, s.id, s);
          }
          if (aboutSections.length === 0) {
            for (const s of SEED_ABOUT_SECTIONS) await storage.saveItem(STORAGE_KEYS.ABOUT_SECTIONS, s.id, s);
          }
          if (courses.length === 0) {
            for (const c of SEED_COURSES) await storage.saveItem(STORAGE_KEYS.COURSES, c.id, c);
          }
          for (const t of SEED_TESTIMONIALS) await storage.saveItem(STORAGE_KEYS.TESTIMONIALS, t.id, t);
          for (const a of SEED_ADS) await storage.saveItem(STORAGE_KEYS.ADS, a.id, a);
          
          // Seed settings if missing
          const live = await storage.getSettings(STORAGE_KEYS.LIVE_SESSION);
          if (!live) {
            await storage.saveSettings(STORAGE_KEYS.LIVE_SESSION, {
              active: false,
              title: "Market Analysis Live",
              link: "https://zoom.us"
            });
          }
        }
      }
    } catch (e) {
      console.warn("Initial seeding check skipped:", e);
    }
  }
};
