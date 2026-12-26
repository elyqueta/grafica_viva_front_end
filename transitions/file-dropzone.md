# File dropzone

Fonte: transitions.dev (`p51`), extraído da página `https://transitions.dev/detail.html?t=file-dropzone`.
O CLI `transitions-dev` não lista este slug (`add file-dropzone` devolve "Unknown transition"), por isso o snippet oficial foi registado aqui e aplicado em `app/cpn/cpn-transitions.css`.

## When to use

Zona de arrasto para ficheiros. Ao passar o rato com um ficheiro, a zona ganha escala, a borda escurece e o ícone sobe. Cada upload abre uma linha num slot fixo com barra de progresso; no fim, a barra fecha e a percentagem troca por um visto.

## HTML usage

```html
<div class="t-dropzone" role="button" tabindex="0" data-drag-over>
  <span class="t-dropzone-icon"><svg><!-- upload --></svg></span>
  <span>Drop files to upload</span>
</div>
<div class="t-dropzone-files">
  <div class="t-dropzone-file" data-state="open">
    <div class="t-dropzone-row">
      <svg><!-- file --></svg>
      <div class="t-dropzone-meta">
        <div class="t-dropzone-name">brand-guide.pdf</div>
        <div class="t-dropzone-bar"><i></i></div>
      </div>
      <div class="t-dropzone-status">
        <span class="t-dropzone-pct">0%</span>
        <span class="t-dropzone-check"><svg><!-- check --></svg></span>
      </div>
    </div>
  </div>
</div>
```

Estado:
- `data-drag-over` na zona durante `dragenter` / `dragleave`.
- Cada ficheiro entra com `data-state="closed"` e passa a `"open"` duas frames depois; a linha anterior passa a `"closed"`.
- JS escreve `scale` na barra `<i>` durante `--dropzone-upload`; ao chegar a 100% define `data-done` no `.t-dropzone-file`.

## Tunable variables

| Variable | Default | Notes |
| --- | --- | --- |
| `--dropzone-dur` | `150ms` | sourced from `--p51-dur` |
| `--dropzone-scale` | `1.01` | sourced from `--p51-scale` |
| `--dropzone-lift` | `3px` | sourced from `--p51-lift` |
| `--dropzone-upload` | `1200ms` | sourced from `--p51-upload` |
| `--dropzone-swap` | `200ms` | sourced from `--p51-swap-dur` |
| `--dropzone-row-in` | `250ms` | sourced from `--p51-row-in` |
| `--dropzone-row-out` | `150ms` | sourced from `--p51-row-out` |
| `--dropzone-row-distance` | `4px` | sourced from `--p51-row-distance` |
| `--dropzone-ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | sourced from `--p51-ease` |

A guarda `@media (prefers-reduced-motion: reduce)` foi mantida em `app/cpn/cpn-transitions.css`.
