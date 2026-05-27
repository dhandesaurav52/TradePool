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
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage as firebaseStorage, handleFirestoreError, OperationType } from './firebase';
import { STORAGE_KEYS, SEED_TESTIMONIALS, SEED_LANDING_SECTIONS, SEED_ADS, SEED_ABOUT_SECTIONS, SEED_JOB_OPENINGS, SEED_COURSES, SEED_BROKER_REFERRALS } from '../constants';
import { Lesson } from '../types';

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

export const compressImage = async (
  file: File,
  maxWidth = 1000,
  maxHeight = 1000,
  quality = 0.7
): Promise<File> => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.HTMLCanvasElement || !file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(img.src);

      let width = img.width;
      let height = img.height;

      // Calculate new dimensions
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      // Fill canvas with white background in case source image contains alpha transparency,
      // which becomes black when converted to JPEG format.
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const compressedFile = new File([blob], file.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          resolve(compressedFile);
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      resolve(file); // Fallback to original
    };
  });
};

export const storage = {
  uploadFile: async (file: File, path: string): Promise<string> => {
    let finalFile = file;
    if (file.type.startsWith('image/')) {
      try {
        finalFile = await compressImage(file);
        console.log(`Image compressed from ${file.size} to ${finalFile.size} bytes`);
      } catch (err) {
        console.warn('Image compression failed, using original file:', err);
      }
    }

    const convertToBase64 = (): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(finalFile);
      });
    };

    if (!firebaseStorage) {
      console.warn("Cloud Storage is not initialized. Falling back gracefully to Base64 Data URL.");
      return convertToBase64();
    }
    try {
      const storageRef = ref(firebaseStorage, path);
      const snapshot = await uploadBytes(storageRef, finalFile);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error: any) {
      console.warn('File Upload to Firebase Storage failed, falling back to Base64:', error);
      const isStorageUnauthorized = error?.code === 'storage/unauthorized' || 
                                    error?.message?.includes('storage/unauthorized') || 
                                    error?.message?.includes('permission') || 
                                    String(error).includes('unauthorized');
      if (isStorageUnauthorized || error) {
        return convertToBase64();
      }
      throw error;
    }
  },

  get: async <T>(key: string, forceRefresh = false, limitCount?: number): Promise<T[]> => {
    if (!key) {
      console.error('storage.get called with empty key');
      return [];
    }

    if (CACHE[key] && !forceRefresh) {
      return CACHE[key];
    }

    const colName = key;
    try {
      let q = query(collection(db, colName));
      
      // Auto-limit enquiries to avoid huge fetches if not specified
      if (key === STORAGE_KEYS.ENQUIRIES && !limitCount) {
        limitCount = 50;
      }

      if (limitCount) {
        const { limit } = await import('firebase/firestore');
        q = query(q, limit(limitCount));
      }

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
    if (!key) {
      console.error('storage.set called with empty key');
      return;
    }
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
    if (!key || !id) {
      console.error('storage.saveItem called with empty key or id', { key, id });
      return;
    }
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
    if (!key || !id) {
      console.error('storage.deleteItem called with empty key or id', { key, id });
      return;
    }
    const colName = key;
    try {
      await deleteDoc(doc(db, colName, id));
      // Invalidate cache
      delete CACHE[key];
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${colName}/${id}`);
    }
  },

  getLessons: async (courseId: string, force = false): Promise<Lesson[]> => {
    const cacheKey = `lessons_${courseId}`;
    if (!force && CACHE[cacheKey]) return CACHE[cacheKey];

    const path = `courses/${courseId}/lessons`;
    try {
      // 1. Get sub-collection lessons (Source of Truth)
      const q = query(collection(db, path), orderBy('order', 'asc'));
      const snapshot = await getDocs(q);
      const subLessons = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Lesson));
      
      // Optimization: If we have sub-collection lessons, we likely don't need to check legacy doc 
      // unless subLessons is empty. This saves 1 read per course edit click.
      let finalLessons = subLessons;

      if (subLessons.length === 0) {
        const courseDoc = await getDoc(doc(db, 'courses', courseId));
        if (courseDoc.exists()) {
          const data = courseDoc.data();
          if (data && data.lessons && Array.isArray(data.lessons)) {
            finalLessons = data.lessons;
          }
        }
      }
      
      CACHE[cacheKey] = finalLessons;
      return finalLessons;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  saveLesson: async (courseId: string, lessonId: string, data: Lesson) => {
    const path = `courses/${courseId}/lessons`;
    try {
      await setDoc(doc(db, path, lessonId), data);
      // Invalidate cache
      delete CACHE[`lessons_${courseId}`];
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${lessonId}`);
    }
  },

  syncLessons: async (courseId: string, lessons: Lesson[]) => {
    const path = `courses/${courseId}/lessons`;
    try {
      // 1. Get current lessons from Firestore
      const snapshot = await getDocs(collection(db, path));
      const existingIds = snapshot.docs.map(d => d.id);
      const newIds = new Set(lessons.map(l => l.id));

      // 2. Delete orphans
      const batch = writeBatch(db);
      for (const id of existingIds) {
        if (!newIds.has(id)) {
          batch.delete(doc(db, path, id));
        }
      }
      
      // 3. Save/Update current lessons
      for (const lesson of lessons) {
        const lessonRef = doc(db, path, lesson.id);
        batch.set(lessonRef, lesson);
      }

      await batch.commit();
      delete CACHE[`lessons_${courseId}`];
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  deleteLesson: async (courseId: string, lessonId: string) => {
    const path = `courses/${courseId}/lessons`;
    try {
      await deleteDoc(doc(db, path, lessonId));
      // Invalidate cache
      delete CACHE[`lessons_${courseId}`];
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${path}/${lessonId}`);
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
            const [sections, aboutSections] = await Promise.all([
              storage.get(STORAGE_KEYS.LANDING_SECTIONS),
              storage.get(STORAGE_KEYS.ABOUT_SECTIONS)
            ]);

            if (sections.length === 0 || aboutSections.length === 0) {
              
              // Seed admin status for the current user (if we have access to write it)
              if (user.uid) {
                await storage.saveItem('admins', user.uid, { 
                  email: user.email, 
                  role: 'admin', 
                  lastLogin: new Date().toISOString() 
                });
              }

              // Seed everything that is empty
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

              const courses = await storage.get(STORAGE_KEYS.COURSES);
              if (courses.length === 0) {
                for (const c of SEED_COURSES) await storage.saveItem(STORAGE_KEYS.COURSES, c.id, c);
              }

              const brokers = await storage.get(STORAGE_KEYS.BROKER_REFERRALS);
              if (brokers.length === 0) {
                for (const b of SEED_BROKER_REFERRALS) await storage.saveItem(STORAGE_KEYS.BROKER_REFERRALS, b.id, b);
              }

              // For initial seed, dispatch a custom event or let components query naturally
              if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('db-seeded'));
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
        const [sections, aboutSections] = await Promise.all([
          storage.get(STORAGE_KEYS.LANDING_SECTIONS),
          storage.get(STORAGE_KEYS.ABOUT_SECTIONS)
        ]);

        if (sections.length === 0 || aboutSections.length === 0) {
          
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
          for (const t of SEED_TESTIMONIALS) await storage.saveItem(STORAGE_KEYS.TESTIMONIALS, t.id, t);
          for (const a of SEED_ADS) await storage.saveItem(STORAGE_KEYS.ADS, a.id, a);
          for (const c of SEED_COURSES) await storage.saveItem(STORAGE_KEYS.COURSES, c.id, c);
          
          const existingBrokers = await storage.get(STORAGE_KEYS.BROKER_REFERRALS);
          if (existingBrokers.length === 0) {
            for (const b of SEED_BROKER_REFERRALS) await storage.saveItem(STORAGE_KEYS.BROKER_REFERRALS, b.id, b);
          }
          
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
