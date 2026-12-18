# ARA 1833 · Viaje Accesible Planificado

[English](README.md) · [Português](README.pt-BR.md) · **Español**

![ARA 1833 demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1833 logo" width="96" align="left">

**Planificador de ruta sin escalones: barreras, calidad del suelo y plazos para reservar asistencia tramo a tramo.**

<br clear="left">

![ARA 1833 interface](assets/print.png)

## Qué hace

- **Nota sin escalones** — fracción sin escalones ponderada por distancia, barreras y suelos irregulares señalados.
- **Plazos de asistencia** — plazo de reserva más temprano según la antelación de cada tramo.
- **Destacado rampa** — una rampa sin escalones en zigzag que lleva la ruta.
- **Trilingual interface** — English (default), Portuguese and Spanish, complete in all three, selector + saved preference. / Interface completa em EN/PT/ES. / Interfaz completa en EN/PT/ES.

![Nota por parada, generada por el propio agente](assets/grafico.svg)

## Ejemplo real (demo determinista)

```console
$ ./bin/ara1833 demo
ARA 1833 Accessible Travel Planner — demo (fictional data) (2026-12-18)
Score: 77.7/100 · Finish 12:57 · Total 237 min
Summary: 99.7% · 48 h
Stops:
  09:18→09:38 Hotel → Central Station (taxi) (score 96) 2.4 km · step-free · surface 90
  09:44→09:59 Central Station platform (lift) (score 98) 180 m · step-free · surface 95
  10:41→10:51 Train to Riverside (score 95.2) 28.0 km · step-free · surface 88
  11:07→11:37 Riverside old town (cobbles) (score 60.2) 650 m · step-free · surface 38
  11:45→12:30 Museum entrance stairs (score 15) 120 m · BARRIER · surface 70
  12:52→12:57 Accessible bus to hotel (score 94) 3.1 km · step-free · surface 85
Alert: long_leg — Train to Riverside
Alert: rough_surface — Riverside old town (cobbles)
Alert: barrier — Museum entrance stairs
Alert: assistance_deadline — Train to Riverside
Recommendations: book_assistance, find_step_free, confirm_lift, allow_buffer
```

## Cómo ejecutarlo

```console
./bin/ara1833 demo                      # deterministic offline demo
./bin/ara1833 plan exemplo/plano.json   # plan your own JSON
./bin/ara1833 grafico assets/grafico.svg
./bin/ara1833 serve                     # http://127.0.0.1:18330
```

Luego abre la dirección `http://127.0.0.1:18330` impresa. La interfaz es completa en inglés (predeterminado), portugués y español, con selector EN/PT/ES visible y preferencia guardada en `localStorage`.

## API local

`GET /api/health` → JSON de salud · `GET /api/demo` → entrada demo + plan · `POST /api/plan` → plan para tu JSON (mismo formato que `exemplo/plano.json`).

## Pruebas

`make check` ejecuta la suite completa (reglas del núcleo, diccionarios trilingües con el mismo conjunto de claves, READMEs enlazados), verifica `assets/grafico.svg` byte a byte contra el comando `grafico` y ejecuta la demo más el archivo de ejemplo.

## Privacidad

Todo funciona en tu máquina, solo en `127.0.0.1`: sin cuenta, sin telemetría, sin red externa, cero dependencias (solo biblioteca estándar). Tus datos nunca salen de la máquina.

## Límites honestos

Límites honestos: los datos de accesibilidad son solo los que introduces; los ascensores se averían, aparecen obras y los operadores cambian reglas. Confirma el acceso sin escalones y la asistencia directamente con cada operador antes de viajar.

## Licencia

MIT — ver [LICENSE](LICENSE).
