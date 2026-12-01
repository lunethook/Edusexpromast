# Administración avanzada de EduSex

## Incluye
- Gestor CRUD de páginas, entradas, textos, imágenes, videos y catálogos guardados en `public.site_content`.
- Subida de multimedia al bucket `contenido-media`.
- Gestión completa de cuentas: crear, modificar nombre/correo/contraseña, eliminar y asignar roles de usuario, colaborador, autor, editor y administrador.
- Configuración básica del sitio: nombre, descripción, colores y enlace de contacto.

## 1. Preparar la base de datos
En Supabase → SQL Editor, ejecuta el archivo `admin-setup.sql`. Conserva la tabla `user_roles` y el administrador ya asignado.

## 2. Desplegar la función segura para cuentas
La creación y eliminación de usuarios nunca debe hacerse desde el navegador con una service role key. Despliega la Edge Function incluida en `supabase/functions/admin-users`:

```bash
supabase functions deploy admin-users
```

Configura los secretos del proyecto en Supabase. La función necesita `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`; Supabase suele inyectar las variables del proyecto automáticamente. Si tu proyecto no las inyecta, configúralas en Edge Function Secrets. Nunca pongas la service role key en archivos HTML o JS.

## 3. Reemplazar archivos
Reemplaza la carpeta del proyecto por la incluida en el ZIP, conservando tu `.git` local.

## Límites funcionales importantes
- Las páginas y entradas se guardan como contenido en la base de datos; no generan automáticamente archivos HTML nuevos. Para mostrarlas en una sección pública, esa sección debe consultar `site_content`.
- EduSex es una aplicación HTML/CSS/JS estática, no WordPress. No existe instalación automática y segura de plugins o temas desde el panel. La configuración guarda identidad visual y enlaces; una integración nueva requiere añadir y desplegar código revisado.
- La lista de usuarios muestra hasta 1,000 cuentas por llamada. Para proyectos mayores se debe añadir paginación.
- Las imágenes y videos subidos al bucket son públicos para quien tenga la URL; no subir material privado.
