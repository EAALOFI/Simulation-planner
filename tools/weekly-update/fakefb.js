(function(){
  const load = () => { try { return JSON.parse(localStorage.getItem("__fs") || "{}"); } catch(e) { return {}; } };
  const save = d => localStorage.setItem("__fs", JSON.stringify(d));
  const mkRef = key => ({
    _key: key,
    get: async () => { const db = load(); return { exists: key in db, data: () => JSON.parse(JSON.stringify(db[key])) }; },
    set: async v => { if (window.__fsFail) throw new Error("offline"); const db = load(); db[key] = JSON.parse(JSON.stringify(v)); save(db); }
  });
  window.firebase = {
    initializeApp(){},
    firestore(){ return {
      collection(c){ return { doc(d){ return mkRef(c + "/" + d); } }; },
      async runTransaction(fn) {
        if (window.__fsFail) throw new Error("offline");
        const writes = [];
        const t = { get: ref => ref.get(), set: (ref, v) => writes.push([ref, v]) };
        const r = await fn(t);
        for (const [ref, v] of writes) await ref.set(v);
        return r;
      }
    }; }
  };
})();
