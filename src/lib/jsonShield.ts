/**
 * JSON Safety Shield
 * Monkey-patches JSON.stringify globally to prevent "Converting circular structure to JSON" exceptions 
 * across the entire application and all third-party libraries (Firebase, Razorpay, etc.).
 */

if (typeof window !== 'undefined') {
  const originalStringify = JSON.stringify;

  JSON.stringify = function (value: any, replacer?: any, space?: any): string {
    const cache = new Set();
    
    const safeReplacer = (key: string, val: any) => {
      if (typeof val === 'object' && val !== null) {
        if (cache.has(val)) {
          return undefined; // skip circular references safely
        }
        cache.add(val);
      }
      if (typeof replacer === 'function') {
        return replacer(key, val);
      }
      return val;
    };

    try {
      // Try stringifying with our custom safeReplacer that intercepts duplicates in the graph
      return originalStringify(value, safeReplacer, space);
    } catch (err) {
      console.warn("Circular reference or stringification error intercepted gracefully in JSON.stringify.", err);
      try {
        // Fallback 1: If an array replacer is specified, project only those fields
        if (Array.isArray(replacer)) {
          const fallbackObj: Record<string, any> = {};
          replacer.forEach(k => {
            if (value && typeof value === 'object' && k in value) {
              fallbackObj[k] = (value as any)[k];
            }
          });
          return originalStringify(fallbackObj, undefined, space);
        }

        // Fallback 2: Perform shallow serialization of top-level properties only
        const shallow: Record<string, any> = {};
        if (value && typeof value === 'object') {
          for (const k in value) {
            try {
              const valType = typeof value[k];
              if (valType !== 'object' && valType !== 'function') {
                shallow[k] = value[k];
              } else if (value[k] === null) {
                shallow[k] = null;
              } else {
                shallow[k] = `[${value[k].constructor?.name || 'Object'}]`;
              }
            } catch (_) {
              shallow[k] = "[Error reading property]";
            }
          }
          return originalStringify(shallow, undefined, space);
        }

        return originalStringify(String(value));
      } catch (_) {
        return '"[Circular/Unserializable Structure]"';
      }
    }
  };
}
