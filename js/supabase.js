
// CONEXIÓN DE EDUCSEX CON SUPABASE

const SUPABASE_URL = "https://etahxnhqwrodjqtexqfm.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KfiOX6vgYPrzZc5hPcYVfQ_dtUKpC7r";

// Crear conexión
window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("EducSex conectado con Supabase");
async function probarConexionSupabase() {
    const { data, error } = await window.supabaseClient
        .from("perfiles")
        .select("*")
        .limit(1);

    if (error) {
        console.error("Error al consultar Supabase:", error.message);
        return;
    }

    console.log("Conexión con la base de datos confirmada");
    console.log("Datos recibidos:", data);
}

probarConexionSupabase();