# OceanScan Archaeology

Demo mobile-first estática em HTML, CSS e JavaScript, com login local de demonstração e modelo 3D em Three.js.

## Acesso da demo

- E-mail: `demo@oceanscan.local`
- Senha: `demo123`

As credenciais ficam em `static/js/app.js` e são comparadas no navegador. Isso serve apenas para demo visual, não para segurança real.

## Como abrir localmente

Abra `index.html` diretamente no navegador ou publique os arquivos em qualquer hospedagem estática.

## Deploy com GitHub Actions e GitHub Pages

O workflow já está em `.github/workflows/deploy-pages.yml`.

Passos:

```bash
git init
git add .
git commit -m "Static OceanScan demo"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git push -u origin main
```

No GitHub:

1. Abra o repositório.
2. Vá em `Settings` > `Pages`.
3. Em `Build and deployment`, selecione `GitHub Actions`.
4. Faça push na branch `main`.
5. A Action `Deploy static demo to GitHub Pages` publicará a demo.

## Estrutura

- `index.html`: página estática completa com login e relatório.
- `static/css/app.css`: layout mobile-first, HUD, navegação e animações.
- `static/js/app.js`: validação do login, animações de scroll e Three.js.
- `static/img/rov-artifact.jpeg`: imagem do artefato usada na missão.
- `.github/workflows/deploy-pages.yml`: deploy automático para GitHub Pages.
