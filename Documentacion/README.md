# Color Studio 

Aplicación web para generar paletas de colores aleatorias, visualizar sus códigos en distintos formatos, bloquear colores favoritos, copiarlos al portapapeles y guardar paletas en el navegador.

## Características

- **Tamaño configurable: Genera paletas de **6, 8 o 9 colores**.
- **Formatos de color:** Visualiza los códigos en **HEX**, **RGBA** o **HSL**.
- **Bloqueo de colores:** Fija los colores que te gusten para conservarlos mientras generas nuevas combinaciones.
- **Copia rápida:** Haz clic sobre el código de cualquier tarjeta para copiarlo al portapapeles con confirmación visual.
- **Persistencia local:** Guarda tus paletas favoritas en `localStorage` y copia todos sus códigos HEX con un solo clic.

### Estructura del proyecto

```text
color-studio/
├── index.html   # Estructura principal y controles de la interfaz
├── estilos.css  # Estilos visuales, cuadrícula y notificaciones
├── index.js     # Lógica de generación, conversión de color y localStorage
└── README.md    # Documentación de uso y despliegue

demo: https://ivanjrgomez10-maker.github.io/ProyectoM1_IvanGomez/