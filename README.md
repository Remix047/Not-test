# 🦥 Not Eligible ($NOT)

> All humans are eligible.

Código abierto de [noteligible.vip](https://noteligible.vip), la web de la memecoin $NOT en Base. $NOT no promete ningún valor y nada aquí es asesoría financiera.

## Funciones
- Conexión de wallet: EIP-6963, wallet inyectada y WalletConnect.
- Firma de verificación (sin gas ni permisos sobre fondos).
- Reclamo de $NOT desde el contrato Airdrop: se paga una cantidad fija de ETH más gas.
- Sistema de referidos y cobro de recompensas. Se requiere un referente distinto de tu propia wallet.
- Estadísticas, actividad reciente y consulta de direcciones leídas de la cadena.
- Tarjeta compartible en X, moneda 3D, menú adaptable y efectos visuales.

## Contratos (Base, Chain ID 8453)
| Contrato | Dirección |
|---|---|
| Token $NOT | `0xd4cfd1fe8a5504d71f1ec283502f1b558c11b44d` |
| Airdrop | `0x5eec75060130ff46905b69a0d6dea83fcc389ecc` |

Este repositorio contiene solo la web. El código de los contratos se consulta en BaseScan.

## Estructura
```
index.html          Página y metadatos
css/styles.css      Estilos
js/polyfills.js     Compatibilidad para WalletConnect
js/app.js           Wallet, contratos, tarjeta, actividad y enlaces
js/effects.js       Animaciones
js/menu.js          Menú móvil
assets/             Logo y moneda
favicon.png, apple-touch-icon.png, og-image.png
CNAME               Dominio de GitHub Pages
```

## Ejecutar en local
No hay compilación ni dependencias que instalar:
```bash
python3 -m http.server 8080
```
Abre http://localhost:8080. No lo abras como `file://`.

## Publicar
GitHub Pages: **Settings → Pages → Deploy from a branch → main / (root)**. Activa **Enforce HTTPS**.

## Configuración
`CFG`, al inicio de `js/app.js`, define la red, los contratos, los RPC y el projectId de WalletConnect. El projectId es público: si haces un fork usa el tuyo, y restringe el oficial a `noteligible.vip` en el panel de Reown.

## Servicios externos
ethers 6.13.4 y WalletConnect 2.17.0 (jsDelivr, con esm.sh de respaldo), Google Fonts, RPC públicos de Base, Multicall3 y Blockscout.

## Seguridad
- Nunca pediremos tu frase semilla ni tu clave privada.
- Revisa cada transacción en tu wallet antes de firmar.
- El propietario del contrato Airdrop puede retirar el ETH acumulado y transferir o renunciar a la propiedad.
- Para reportar un fallo, contacta a [@Noteligiblevip](https://x.com/Noteligiblevip). No incluyas datos sensibles en issues públicos.

## Licencia
[MIT](LICENSE). Si haces un fork, no suplantes al proyecto oficial ni uses su dominio o redes.
