# Analizador léxico, sintáctico e intérprete de un subconjunto de JavaScript

Este proyecto implementa un analizador léxico, sintáctico y semántico utilizando ANTLR4 y Node.js para un subconjunto reducido del lenguaje JavaScript (Tema 39568_17).

## Requisitos Previos

- Node.js (versión 16 o superior).

## Instalación

1. Clonar el repositorio.
2. Abrir una terminal en la carpeta `analizador`.
3. Ejecutar el comando para instalar las dependencias: `npm install`

## Ejecución

Para ejecutar el analizador con el archivo de prueba por defecto (`input.txt`), ejecutar: `npm start`

El programa imprimirá en la consola:

1. La tabla de lexemas y tokens.
2. El resultado del análisis léxico y sintáctico (indicando si es correcto o si hay errores, con su línea y causa).
3. El árbol de análisis sintáctico concreto.
4. La interpretación: muestra el código fuente y lo ejecuta (asignaciones, console.log y bucles do-while).

## Archivos de Prueba Incluidos

Se incluyen 4 archivos de prueba (en la raíz del repositorio) para verificar el funcionamiento:

- `input_correcto_1.txt` (Correcto)
- `input_correcto_2.txt` (Correcto)
- `input_incorrecto_1.txt` (Incorrecto - Falta punto y coma)
- `input_incorrecto_2.txt` (Incorrecto - Falta un operando)

Para probar uno de estos archivos, desde la carpeta `analizador` ejecutar, por ejemplo: `node index.js ../input_correcto_1.txt`

## Gramática

La gramática asignada está en el archivo `gramatica.txt` (en texto) y en `analizador/MiniJS.g4` (en notación ANTLR4).
