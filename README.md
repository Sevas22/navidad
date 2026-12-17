# 🎄 Amigo Secreto · Navidad en Familia

App en Next.js para sortear el amigo secreto y enviar a cada persona un link privado por WhatsApp.
Al abrir el regalo se descubre el amigo secreto y suena la canción familiar.

## Cómo funciona
- El sorteo y los celulares viven **solo en el servidor** (variables de entorno).
- Cada link va cifrado (AES-256-GCM): ni el organizador ve a quién le tocó quién.
- El sorteo es estable: cambia únicamente si cambian las personas, las parejas o `SECRETO`.

## Ejecutar
```bash
npm install
cp .env.example .env.local   # y completar
npm run dev
```

## Desplegar en Vercel
Importar el repositorio y agregar las variables `PARTICIPANTES`, `PAREJAS`, `CLAVE_ADMIN` y `SECRETO`.
Usar el repositorio en **privado**: incluye una foto familiar.
