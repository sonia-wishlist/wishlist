// Облачное хранилище подарков и фото в Supabase.
const DB = (function () {
  async function uploadPhoto(blob) {
    const name = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
    const { error } = await window.sb.storage
      .from('photos')
      .upload(name, blob, { contentType: 'image/jpeg' });
    if (error) throw error;
    return window.sb.storage.from('photos').getPublicUrl(name).data.publicUrl;
  }

  return {
    async all() {
      const { data, error } = await window.sb
        .from('gifts')
        .select('*')
        .order('created', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async add(g) {
      const image_url = g.image ? await uploadPhoto(g.image) : '';
      const { error } = await window.sb.from('gifts').insert({
        title: g.title,
        link: g.link || '',
        comment: g.comment || '',
        image_url,
        done: !!g.done,
        created: g.created || Date.now(),
      });
      if (error) throw error;
    },
    async put(g) {
      const patch = {};
      if ('done' in g) patch.done = !!g.done;
      if ('title' in g) patch.title = g.title;
      if ('link' in g) patch.link = g.link || '';
      if ('comment' in g) patch.comment = g.comment || '';
      if (g.image) {
        patch.image_url = await uploadPhoto(g.image);
      } else if ('image_url' in g) {
        patch.image_url = g.image_url || '';
      }
      const { error } = await window.sb.from('gifts').update(patch).eq('id', g.id);
      if (error) throw error;
    },
    async remove(id) {
      const { error } = await window.sb.from('gifts').delete().eq('id', id);
      if (error) throw error;
    },
    async reserve(id, isReserved) {
      const { error } = await window.sb.rpc('set_gift_reserved', {
        gift_id: id,
        is_reserved: !!isReserved,
      });
      if (error) throw error;
    },
  };
})();
