# MP Dashboard

Responzivní webová aplikace pro sledování postupu maturitního projektu.
Postaveno na React + TypeScript + Vite, hostuje se jako statický web na GitHub Pages.

## Funkce

- **Dashboard** — celkový progress, poslední aktivita, blížící se termíny
- **Komponenty** — seznam součástek se stavy (objednáno/mám/zapojeno/otestováno/problém), cenami, odkazy
- **Účetnictví** — nákupy s fotografiemi účtenek (IndexedDB), srovnání nákladů
- **Kód projektu** — editor kódu (CodeMirror) s spouštěním Pythonu přes Pyodide
- **Záznamy** — textový deník s vyhledáváním
- **Kalendář** — měsíční zobrazení událostí (úkoly, zásilky, milestony)
- **To-do list** — úkoly s prioritami a termíny
- **Tmavý/světlý režim**
- **Export/Import dat** jako JSON (zálohy, přenos mezi zařízeními)
- Data uložena lokálně v **IndexedDB** (včetně obrázků)

## Nasazení na GitHub Pages

1. **Pushni kód na GitHub** (tento repozitář)
2. V repozitáři jdi na **Settings → Pages**
3. Jako **Source** vyber **GitHub Actions**
4. Workflow `.github/workflows/deploy.yml` se spustí automaticky při push na `main`
5. Aplikace bude dostupná na `https://<user>.github.io/MP-dashboard/`

### Ruční nasazení

Pokud chceš nasadit ručně:

```bash
npm install
npm run build
```

Obsah složky `dist/` nahraj na GitHub Pages.

## Změna hesla

Heslo je ověřováno proti SHA-256 hashi v `src/utils/auth.ts`.

1. Otevři browser konzoli (F12) na libovolné stránce
2. Spusť:

```javascript
const encoder = new TextEncoder();
const data = encoder.encode('TVÉ_NOVÉ_HESLO');
crypto.subtle.digest('SHA-256', data).then(h =>
  console.log(Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, '0')).join(''))
);
```

3. Zkopíruj výsledek do konstanty `PASSWORD_HASH` v `src/utils/auth.ts`:

```typescript
const PASSWORD_HASH = 'sem_vlož_hash'
```

4. Commitni a pushni změnu

> **Poznámka:** Jedná se o ochranu proti náhodnému pohledu, ne o skutečné zabezpečení.
> Hash i logika jsou viditelné v kódu.

## Zálohování dat

1. Otevři aplikaci
2. Klikni na **Export** v horním panelu
3. Stáhne se JSON soubor s celým obsahem (včetně obrázků účtenek jako base64)
4. Soubor si ulož na bezpečném místě

Pro obnovení: **Import** → vyber JSON soubor.

## Vývoj lokálně

```bash
npm install
npm run dev
```

Aplikace poběží na `http://localhost:5173/MP-dashboard/`

## Technologie

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB) (přes `idb`)
- [CodeMirror](https://uiwjs.github.io/react-codemirror/) pro editor kódu
- [Pyodide](https://pyodide.org/) pro spouštění Pythonu v prohlížeči
- [Lucide React](https://lucide.dev/) pro ikony
