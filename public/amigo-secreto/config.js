// Conexión con la base de datos de Supabase del amigo secreto.
// url: Project URL (Supabase › Project Settings › Data API).
// key: la llave publicable (sb_publishable_…) o la anon. Es pública por diseño:
//      la base solo deja llamar las funciones del sorteo, no leer las tablas.
window.AMIGO_CONFIG = {
  url: 'https://dpstrinerqpvgdqvfpem.supabase.co',
  key: 'sb_publishable_-n638HrKu8vtxzCGYyteGw_O_ZRn3F9',
  tope: 200000,
  fecha: '24 de diciembre'
};
