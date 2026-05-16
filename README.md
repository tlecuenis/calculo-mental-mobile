# MentalMath - Desafío de Cálculo Mental

MentalMath es una aplicación móvil desarrollada con **React Native** y **Expo** diseñada para entrenar la agilidad mental a través de operaciones matemáticas rápidas.

## 🧠 Lógica de Negocio

El juego se basa en resolver operaciones aritméticas en el menor tiempo posible para acumular puntos.

### Modos de Juego
1.  **Clásico**: El usuario debe escribir el resultado exacto de la operación usando un teclado numérico. Tiene un número fijo de rondas.
2.  **Verdadero / Falso (V/F)**: Se presenta una operación con un resultado propuesto, y el usuario debe decidir rápidamente si es correcto o incorrecto.
3.  **Múltiple Opción**: Se presentan 4 opciones posibles y solo una es la correcta.
4.  **Blitz (Contrarreloj)**: Similar al modo clásico, pero el usuario no tiene un límite de rondas, sino un tiempo global (ej. 60 segundos) para resolver la mayor cantidad de cuentas posible.

### Niveles de Dificultad
- **Fácil**: Operaciones de suma y resta con números del 1 al 10.
- **Medio**: Operaciones de suma, resta y multiplicación con números del 1 al 50.
- **Difícil**: Incluye división, con números hasta el 100. Las divisiones siempre dan resultados enteros.

### Sistema de Puntuación
La puntuación premia la velocidad y penaliza el error o la inactividad:
- **Acierto Rápido**: +100 puntos (si se responde en menos del 25% del tiempo asignado).
- **Acierto Estándar**: +70 puntos.
- **Error**: -30 puntos.
- **Tiempo Agotado**: -50 puntos.

---

## 🛠 Soluciones Técnicas e Implementación

Durante el desarrollo, se aplicaron soluciones específicas para garantizar una experiencia de usuario (UX) fluida y robusta.

### 1. Diseño Adaptativo y Centrado (Responsive UI)
- **Desafío**: Los elementos de la interfaz (botones de respuesta, inputs) se desbordaban en pantallas pequeñas o aparecían descentrados en ciertos modos.
- **Solución**: Se migró de cálculos basados en dimensiones fijas (`Dimensions.get('window')`) a una estructura basada en **Flexbox** y anchos porcentuales.
- **Implementación**:
    - Uso de `flexDirection: 'row'` con `flexWrap: 'wrap'` para las cuadrículas de opciones.
    - Contenedores unificados con `width: '100%'` y `justifyContent: 'center'` para asegurar que los elementos se mantengan dentro de los márgenes de seguridad (paddings) definidos.

### 2. Prevención de Recortes de Texto (Clipping)
- **Desafío**: En fuentes de gran tamaño, los caracteres como el signo `=` o los resultados negativos se cortaban verticalmente en algunos dispositivos.
- **Solución**: Se implementó un `lineHeight` explícito y `paddingVertical` en las filas de las ecuaciones, junto con la propiedad `adjustsFontSizeToFit` para que el texto se reduzca automáticamente si la operación es muy larga.

### 3. Persistencia de Datos
- **Implementación**: Se utiliza `AsyncStorage` para almacenar los récords personales (`High Scores`) y el historial de partidas localmente.
- **Seguridad**: Los datos se guardan en el almacenamiento privado del sistema operativo, garantizando que el progreso del usuario se mantenga al cerrar la aplicación.

### 4. Robustez de la Lógica de Juego
- **Bug Fix**: Se detectó que era posible sumar puntos después de que el tiempo llegara a cero debido a la latencia de las animaciones.
- **Solución**: Se añadió una validación estricta en el hook `useGameEngine` que bloquea cualquier entrada manual si el estado de `timeLeft` es menor o igual a cero.

---

## 🚀 Instalación y Ejecución

1. Clonar el repositorio.
2. Instalar dependencias: `npm install`.
3. Iniciar el proyecto: `npx expo start`.
