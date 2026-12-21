# CARLITOS RACHA SPORT — Análisis Inteligente Deportivo

PWA móvil-first con servidor Node.js. El proyecto empieza en **modo demo** y solo cambia a conectado cuando el servidor confirma la clave y API-Sports responde.

## Publicar en Render desde GitHub
1. Crea un repositorio nuevo en GitHub llamado `carlitos-racha-sport-v2` (recomendado: **privado**).
2. Sube todos los archivos y carpetas de este proyecto a la raíz del repositorio. No subas `.env`.
3. En Render: **New + → Web Service → Connect GitHub repository**.
4. Render detectará `render.yaml`; usa `npm install` y `npm start`.
5. En Render → Environment añade `API_FOOTBALL_KEY` con tu clave. Nunca la pongas en GitHub, el HTML o localStorage.
6. Despliega y prueba `https://TU-SERVICIO.onrender.com/api/health`. Debe mostrar `ok:true`. `apiKeyConfigured:true` confirma que el secreto está configurado, no que el plan tenga todos los endpoints.
7. Prueba `/api/status` y desde Cuenta usa “Probar conexión”.

## Ejecutar localmente
- Node.js 20+
- `npm install`
- Define `API_FOOTBALL_KEY` como variable de entorno.
- `npm start`
- Abre `http://localhost:3000`.

## Endpoints del servidor
- `GET /api/health`
- `GET /api/status`
- `GET /api/football/fixtures?date=YYYY-MM-DD`
- `GET /api/football/fixtures?live=all`
- `GET /api/football/odds?fixture=ID`
- `GET /api/basketball/games?...` y `/api/basketball/odds?...`
- `GET /api/nfl/games?...` y `/api/nfl/odds?...`

NBA/NFL dependen de cobertura y plan API-Sports. Se aplica caché de 4 h en baloncesto y NFL. Tenis requiere proveedor aparte.

## Reglas responsables
Los mercados son Ganador (local/visitante/ML), Gol 1T +0.5, Córners +7.5, Goles +2.5 y BTTS Sí. No se incluyen doble oportunidad ni +1.5. EV = p × cuota − 1. Se acepta EV entre +3% y +10% inclusive del límite inferior y exclusivo del superior. Kelly se calcula como ((cuota × p) − 1)/(cuota − 1); stake = saldo × Kelly × 0.15, con límites configurables. No se fabrican cuotas ni probabilidades. El modelo Poisson de goles es una aproximación de goles totales y no debe usarse como probabilidad validada de córners o mercados de jugador.
