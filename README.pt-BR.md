# ARA 1833 · Viagem Acessível Planejada

[English](README.md) · **Português** · [Español](README.es.md)

![ARA 1833 demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1833 logo" width="96" align="left">

**Planejador de rota sem degraus: barreiras, qualidade do piso e prazos para reservar assistência trecho a trecho.**

<br clear="left">

![ARA 1833 interface](assets/print.png)

## O que faz

- **Nota sem degraus** — fração sem degraus ponderada por distância, barreiras e pisos irregulares sinalizados.
- **Prazos de assistência** — prazo de reserva mais cedo a partir da antecedência de cada trecho.
- **Destaque rampa** — uma rampa sem degraus em zigue-zague carregando a rota.
- **Trilingual interface** — English (default), Portuguese and Spanish, complete in all three, selector + saved preference. / Interface completa em EN/PT/ES. / Interfaz completa en EN/PT/ES.

![Nota por parada, gerada pelo próprio agente](assets/grafico.svg)

## Exemplo real (demo determinística)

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

## Como rodar

```console
./bin/ara1833 demo                      # deterministic offline demo
./bin/ara1833 plan exemplo/plano.json   # plan your own JSON
./bin/ara1833 grafico assets/grafico.svg
./bin/ara1833 serve                     # http://127.0.0.1:18330
```

Depois abra o endereço `http://127.0.0.1:18330` impresso. A interface é completa em inglês (padrão), português e espanhol, com seletor EN/PT/ES visível e preferência salva em `localStorage`.

## API local

`GET /api/health` → JSON de saúde · `GET /api/demo` → entrada demo + plano · `POST /api/plan` → plano para o seu JSON (mesmo formato de `exemplo/plano.json`).

## Testes

`make check` roda a suíte completa (regras do núcleo, dicionários trilíngues com o mesmo conjunto de chaves, READMEs linkados), confere `assets/grafico.svg` byte a byte contra o comando `grafico` e roda a demo mais o arquivo de exemplo.

## Privacidade

Tudo roda na sua máquina, só em `127.0.0.1`: sem conta, sem telemetria, sem rede externa, zero dependências (só biblioteca padrão). Seus dados nunca saem da máquina.

## Limites honestos

Limites honestos: os dados de acessibilidade são só os que você informa; elevadores quebram, obras surgem e operadoras mudam regras. Confirme o acesso sem degraus e a assistência direto com cada operadora antes de viajar.

## Licença

MIT — veja [LICENSE](LICENSE).
