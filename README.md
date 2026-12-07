<p align="center">
  <strong>☀️ SolarVisionOS for Claude</strong><br/>
  Your Solar Vision OS prospects, routes, mileage, and follow-ups, run by chatting with your own AI.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: Proprietary" src="https://img.shields.io/badge/license-Proprietary-B3470A?style=flat-square"></a>
  <a href="plugins/solarvisionos/.claude-plugin/plugin.json"><img alt="Version 0.1.2" src="https://img.shields.io/badge/version-0.1.2-F8761F?style=flat-square"></a>
  <a href="#install"><img alt="Claude plugin" src="https://img.shields.io/badge/Claude-plugin-D97757?style=flat-square&logo=claude&logoColor=white"></a>
  <a href="https://modelcontextprotocol.io"><img alt="MCP: Streamable HTTP" src="https://img.shields.io/badge/MCP-Streamable%20HTTP-14110D?style=flat-square"></a>
  <a href="#requirements"><img alt="SVOS plan: Pro and up" src="https://img.shields.io/badge/SVOS%20plan-Pro%2B-F8761F?style=flat-square"></a>
  <a href="#español"><img alt="Languages: English and Puerto Rican Spanish" src="https://img.shields.io/badge/lang-EN%20%7C%20ES--PR-051424?style=flat-square"></a>
  <a href="https://github.com/Innovatask-com"><img alt="Built by Innovatask LLC" src="https://img.shields.io/badge/built%20by-Innovatask%20LLC-14110D?style=flat-square"></a>
  <img alt="Made in Puerto Rico" src="https://img.shields.io/badge/made%20in-Puerto%20Rico-F8761F?style=flat-square">
</p>

<p align="center"><strong>English</strong> · <a href="#español">Español</a></p>

Manage your SolarVisionOS prospects, routes, mileage, and follow-ups by chatting with Claude, using your own Claude subscription. Claude always shows you what it's about to change and waits for your OK before saving anything.

## What you can ask

| Say something like | What happens | Plan |
|---|---|---|
| "Add these leads" (paste a list, even with rough locations like "frente a la iglesia en Moca") | Adds the leads, finds their map location, flags the ones it can't place | Pro |
| "Which leads are closest to Aguadilla?" | Lists your nearest leads with distances | Pro |
| "Mark these as callback, then set reminders for tomorrow at 10am" | Updates statuses and creates follow-up tasks | Pro |
| "Who do I need to follow up with today?" then "Log that I called María, no answer, remind me tomorrow at 9" | Shows the leads that are overdue, due today, or never contacted, and logs the calls you made with their reminder | Pro |
| "Plan tomorrow's route through my leads in Mayagüez" | Builds a route ordered for the shortest drive | Power |
| "Calculate today's mileage and add it" | Logs the miles and the IRS deduction to your ledger | Power |

More copy-ready prompts, in English and Spanish: see the [prompt library](prompts/README.md).

## How it works

```mermaid
flowchart LR
  rep(["Sales rep"])
  subgraph ai["Your AI assistant"]
    claude["Claude<br/>web · desktop · mobile"]
    skills["SVOS plugin<br/>5 skills + safety rules"]
    other["ChatGPT · Grok<br/>connector only"]
  end
  subgraph svos["Solar Vision OS"]
    mcp["SVOS MCP server<br/>sign-in · plan check · confirm tokens"]
    data[("Your SVOS account<br/>leads · routes · mileage · tasks")]
  end
  sync["GoHighLevel · Zoho · Notion<br/>your calendar"]
  rep -->|"asks in English or Spanish"| claude
  claude --- skills
  claude -->|"tool calls"| mcp
  other -->|"tool calls"| mcp
  mcp -->|"same permissions as the app"| data
  data -.->|"SVOS syncs on its own"| sync
```

- **The plugin** teaches Claude how SVOS works: how to read Puerto Rico locations, when to ask before saving, how mileage is logged.
- **The SVOS server** does the real work behind your sign-in. It only sees what your account sees in the app, checks your plan, and refuses any change you didn't confirm.
- **Other CRMs** are never written to directly. SVOS keeps GoHighLevel, Zoho, Notion, and your calendar in sync by itself.

### Nothing is saved without your OK

```mermaid
sequenceDiagram
  actor Rep
  participant C as Claude
  participant S as SVOS server
  Rep->>C: Mark these 3 leads as callback
  C->>S: Preview (nothing saved yet)
  S-->>C: What would change + one-time confirm token
  C->>Rep: 3 leads to Callback, Thursday Dec 3. OK?
  Rep->>C: Dale
  C->>S: Same request + confirm token
  S-->>C: Saved (token works once, expires in 10 min)
  C->>Rep: What was saved and what was skipped
```

## Requirements
- A SolarVisionOS **Pro** plan or higher. Route planning and mileage need **Power** or higher.
- A Claude account (web, desktop, or mobile).

## Install
1. In Claude (web or desktop), open **Plugins** (or **Customize > Plugins**) and choose **Add marketplace**.
2. Enter `luivc1/solarvisionos-claude-plugin`.
3. Install **solarvisionos**.
4. The first time you use it, Claude asks you to sign in to SolarVisionOS. Sign in with your SVOS account.

After installing, it also works in the Claude mobile app.

In Claude Code: `/plugin install solarvisionos --marketplace luivc1/solarvisionos-claude-plugin`

## Repo map

```mermaid
flowchart LR
  subgraph install["What reps install"]
    mk[".claude-plugin/marketplace.json<br/>marketplace listing"]
    pj["plugins/solarvisionos/.claude-plugin/plugin.json<br/>name · version · license"]
    mcpj["plugins/solarvisionos/.mcp.json<br/>SVOS server address"]
    sk["plugins/solarvisionos/skills/<br/>svos-basics<br/>svos-lead-import<br/>svos-find-nearby<br/>svos-daily-mileage<br/>svos-follow-ups"]
  end
  subgraph net["Safety net, run before every change"]
    ct["contracts/tools.json<br/>mirror of the live SVOS tools"]
    t["test/<br/>structure · skills · guardrails"]
    rc["scripts/release-check.mjs"]
    ev["evals/scenarios.md<br/>real conversations, EN and ES"]
  end
  subgraph rules["Rules and legal"]
    ag["AGENTS.md · CLAUDE.md · GEMINI.md<br/>rules for AI agents editing this repo"]
    lic["LICENSE<br/>proprietary"]
  end
  mk --> pj
  pj --> mcpj
  pj --> sk
  t -.->|"checks skills against"| ct
  rc -.->|"checks"| mcpj
```

## Privacy
Claude only sees what your SVOS account can see in the app. You can disconnect anytime from SVOS Settings > AI Connections. Full policy: https://solarvisionos.com/legal/privacy

## License and copyright
**Proprietary software.** Copyright © 2026 Solar Vision OS. All rights reserved.

You may install and use this plugin, unmodified, only with an active Solar Vision OS subscription on a plan that includes AI connections. You may not copy, modify, redistribute, or reuse its skills or instructions with any other product. Being able to read these files does not give you those rights. Full terms: [LICENSE](LICENSE).

"Solar Vision OS", "SolarVisionOS", and the Solar Vision OS logo are trademarks of Solar Vision OS.

Built and maintained by **[Innovatask LLC](https://github.com/Innovatask-com)**, an infrastructure-as-a-service company in Puerto Rico.

---

## Español

Maneja tus prospectos, rutas, millaje y seguimientos de SolarVisionOS conversando con Claude, usando tu propia suscripción de Claude. Claude siempre te muestra lo que va a cambiar y espera tu OK antes de guardar.

## Qué le puedes pedir

| Dile algo como | Qué pasa | Plan |
|---|---|---|
| "Añade estos prospectos" (pega una lista, aunque tenga ubicaciones aproximadas como "frente a la iglesia en Moca") | Añade los prospectos, les busca la ubicación en el mapa y te avisa cuáles no pudo ubicar | Pro |
| "¿Cuáles prospectos están más cerca de Aguadilla?" | Te da tus prospectos más cercanos con la distancia | Pro |
| "Márcalos como callback y ponme recordatorios para mañana a las 10am" | Cambia los estatus y crea las tareas de seguimiento | Pro |
| "¿A quién le doy seguimiento hoy?" y luego "Registra que llamé a María y no contestó, recuérdamelo mañana a las 9" | Te muestra los prospectos atrasados, para hoy o sin contactar, y registra las llamadas que hiciste con su recordatorio | Pro |
| "Ármame la ruta de mañana con mis prospectos en Mayagüez" | Arma una ruta en el orden más corto para guiar | Power |
| "Calcula el millaje de hoy y añádelo" | Registra las millas y la deducción del IRS en tu libro de gastos | Power |

Más prompts listos para copiar, en español e inglés: mira la [biblioteca de prompts](prompts/README.md).

## Cómo funciona

```mermaid
flowchart LR
  rep(["Vendedor"])
  subgraph ai["Tu asistente de IA"]
    claude["Claude<br/>web · escritorio · móvil"]
    skills["Plugin de SVOS<br/>5 skills + reglas de seguridad"]
    other["ChatGPT · Grok<br/>solo el conector"]
  end
  subgraph svos["Solar Vision OS"]
    mcp["Servidor MCP de SVOS<br/>inicio de sesión · plan · tokens de confirmación"]
    data[("Tu cuenta de SVOS<br/>prospectos · rutas · millaje · tareas")]
  end
  sync["GoHighLevel · Zoho · Notion<br/>tu calendario"]
  rep -->|"pregunta en español o inglés"| claude
  claude --- skills
  claude -->|"llamadas a herramientas"| mcp
  other -->|"llamadas a herramientas"| mcp
  mcp -->|"los mismos permisos que la app"| data
  data -.->|"SVOS sincroniza por su cuenta"| sync
```

- **El plugin** le enseña a Claude cómo funciona SVOS: cómo leer ubicaciones de Puerto Rico, cuándo preguntar antes de guardar y cómo se registra el millaje.
- **El servidor de SVOS** hace el trabajo real detrás de tu inicio de sesión. Solo ve lo que tu cuenta ve en la app, verifica tu plan y rechaza cualquier cambio que no hayas confirmado.
- **Los otros CRM** nunca se tocan directamente. SVOS mantiene GoHighLevel, Zoho, Notion y tu calendario al día por su cuenta.

### Nada se guarda sin tu OK

```mermaid
sequenceDiagram
  actor Rep as Vendedor
  participant C as Claude
  participant S as Servidor de SVOS
  Rep->>C: Marca estos 3 prospectos como callback
  C->>S: Vista previa (todavía no se guarda nada)
  S-->>C: Qué cambiaría + token de confirmación de un solo uso
  C->>Rep: 3 prospectos a Callback, jueves 3 de diciembre. ¿OK?
  Rep->>C: Dale
  C->>S: La misma petición + token de confirmación
  S-->>C: Guardado (el token sirve una vez y vence en 10 min)
  C->>Rep: Qué se guardó y qué se omitió
```

## Requisitos
- Plan **Pro** de SolarVisionOS o superior. Las rutas y el millaje requieren **Power** o superior.
- Una cuenta de Claude (web, escritorio o móvil).

## Instalación
1. En Claude (web o escritorio), abre **Plugins** (o **Customize > Plugins**) y elige **Add marketplace**.
2. Escribe `luivc1/solarvisionos-claude-plugin`.
3. Instala **solarvisionos**.
4. La primera vez que lo uses, Claude te pedirá entrar a SolarVisionOS. Entra con tu cuenta de SVOS.

Luego de instalarlo, también funciona en la app móvil de Claude.

En Claude Code: `/plugin install solarvisionos --marketplace luivc1/solarvisionos-claude-plugin`

## Mapa del repo

```mermaid
flowchart LR
  subgraph install["Lo que instalan los vendedores"]
    mk[".claude-plugin/marketplace.json<br/>listado del marketplace"]
    pj["plugins/solarvisionos/.claude-plugin/plugin.json<br/>nombre · versión · licencia"]
    mcpj["plugins/solarvisionos/.mcp.json<br/>dirección del servidor de SVOS"]
    sk["plugins/solarvisionos/skills/<br/>svos-basics<br/>svos-lead-import<br/>svos-find-nearby<br/>svos-daily-mileage<br/>svos-follow-ups"]
  end
  subgraph net["Red de seguridad, se corre antes de cada cambio"]
    ct["contracts/tools.json<br/>copia de las herramientas reales de SVOS"]
    t["test/<br/>estructura · skills · reglas"]
    rc["scripts/release-check.mjs"]
    ev["evals/scenarios.md<br/>conversaciones reales, EN y ES"]
  end
  subgraph rules["Reglas y legal"]
    ag["AGENTS.md · CLAUDE.md · GEMINI.md<br/>reglas para agentes de IA que editan este repo"]
    lic["LICENSE<br/>propietaria"]
  end
  mk --> pj
  pj --> mcpj
  pj --> sk
  t -.->|"compara los skills con"| ct
  rc -.->|"verifica"| mcpj
```

## Privacidad
Claude solo ve lo que tu cuenta de SVOS puede ver en la app. Puedes desconectarlo cuando quieras desde SVOS Configuración > Conexiones de IA. Política completa: https://solarvisionos.com/legal/privacy

## Licencia y derechos de autor
**Software propietario.** Copyright © 2026 Solar Vision OS. Todos los derechos reservados.

Puedes instalar y usar este plugin, sin modificarlo, solo con una suscripción activa de Solar Vision OS en un plan que incluya conexiones de IA. No puedes copiar, modificar, redistribuir ni usar sus skills o instrucciones con ningún otro producto. Poder leer estos archivos no te da esos derechos. Términos completos: [LICENSE](LICENSE) (en inglés).

"Solar Vision OS", "SolarVisionOS" y el logo de Solar Vision OS son marcas de Solar Vision OS.

Desarrollado y mantenido por **[Innovatask LLC](https://github.com/Innovatask-com)**, una compañía de infraestructura como servicio en Puerto Rico.
