// ============================================================
//  index.js  -  Programa principal del analizador / traductor
//  Tema: 39568_17  (subconjunto reducido de JavaScript)
//
//  Realiza las 4 tareas pedidas en la consigna:
//   1) Análisis léxico y sintáctico (informa errores con línea y causa)
//   2) Tabla de lexemas-tokens
//   3) Árbol de análisis sintáctico concreto (en texto)
//   4) Interpretación: muestra el código fuente y lo ejecuta
// ============================================================

import antlr4, { CharStreams, CommonTokenStream, Token, ErrorListener } from "antlr4";
import fs from "fs";
import readline from "readline";

import MiniJSLexer from "./generated/MiniJSLexer.js";
import MiniJSParser from "./generated/MiniJSParser.js";
import { CustomVisitor } from "./CustomVisitor.js";

// ------------------------------------------------------------
//  Recolector de errores (léxicos o sintácticos).
//  Reemplaza al listener por defecto de ANTLR para poder
//  guardar cada error con su línea, columna y causa.
// ------------------------------------------------------------
class RecolectorErrores extends ErrorListener {
  constructor(fase) {
    super();
    this.fase = fase; // "LÉXICO" o "SINTÁCTICO"
    this.errores = [];
  }
  syntaxError(recognizer, offendingSymbol, line, column, msg, e) {
    this.errores.push({ fase: this.fase, line, column, msg });
  }
}

// ------------------------------------------------------------
//  Imprime el árbol de análisis sintáctico concreto en forma
//  indentada (más legible que la versión entre paréntesis).
// ------------------------------------------------------------
function arbolIndentado(nodo, parser, sangria = "") {
  // Nodo de regla (tiene ruleIndex) -> imprimo el nombre de la regla
  if (nodo.ruleIndex !== undefined && nodo.ruleIndex !== null) {
    const nombre = parser.ruleNames[nodo.ruleIndex];
    let texto = sangria + nombre + "\n";
    for (let i = 0; i < nodo.getChildCount(); i++) {
      texto += arbolIndentado(nodo.getChild(i), parser, sangria + "   ");
    }
    return texto;
  }
  // Nodo terminal (hoja) -> imprimo el lexema entre comillas
  return sangria + "'" + nodo.getText() + "'\n";
}

// ------------------------------------------------------------
//  Construye la tabla de lexemas-tokens haciendo una pasada
//  léxica independiente sobre la entrada.
// ------------------------------------------------------------
function tablaDeTokens(input, erroresLexicos) {
  const lexer = new MiniJSLexer(CharStreams.fromString(input));
  lexer.removeErrorListeners();
  const recolector = new RecolectorErrores("LÉXICO");
  lexer.addErrorListener(recolector);

  const filas = [];
  let token = lexer.nextToken();
  while (token.type !== Token.EOF) {
    filas.push({
      lexema: token.text,
      token: MiniJSLexer.symbolicNames[token.type] || "(desconocido)",
      linea: token.line,
      columna: token.column + 1,
    });
    token = lexer.nextToken();
  }
  // Devuelvo los errores léxicos encontrados durante esta pasada
  erroresLexicos.push(...recolector.errores);
  return filas;
}

function imprimirTabla(filas) {
  const anchoLex = Math.max(7, ...filas.map((f) => String(f.lexema).length));
  const anchoTok = Math.max(7, ...filas.map((f) => String(f.token).length));
  const pad = (s, n) => String(s).padEnd(n, " ");

  console.log(
    pad("LEXEMA", anchoLex) + " | " + pad("TOKEN", anchoTok) + " | LÍNEA | COL"
  );
  console.log("-".repeat(anchoLex + anchoTok + 22));
  for (const f of filas) {
    console.log(
      pad(f.lexema, anchoLex) +
        " | " +
        pad(f.token, anchoTok) +
        " | " +
        pad(f.linea, 5) +
        " | " +
        f.columna
    );
  }
}

// ============================================================
//  PROGRAMA PRINCIPAL
// ============================================================
async function main() {
  let input;
  // Se puede indicar el archivo de entrada por argumento:
  //   node index.js ../input_correcto_2.txt
  // Si no se indica, se usa input.txt
  const archivo = process.argv[2] || "input.txt";
  // 1) Intento leer la entrada desde el archivo (lectura síncrona)
  try {
    input = fs.readFileSync(archivo, "utf8");
  } catch (err) {
    // 2) Si no existe el archivo, la pido por teclado
    input = await leerCadena();
  }

  console.log("============================================================");
  console.log(" ANALIZADOR DE UN SUBCONJUNTO DE JavaScript (ANTLR4)");
  console.log("============================================================");

  // ---------- TAREA 4 (parte 1): mostrar el código fuente ----------
  console.log(`\n>> CÓDIGO FUENTE (${archivo}) en lenguaje JavaScript:\n`);
  console.log(input.replace(/\s*$/, ""));

  // ---------- TAREA 2: tabla de lexemas-tokens ----------
  const erroresLexicos = [];
  const filas = tablaDeTokens(input, erroresLexicos);
  console.log("\n>> TABLA DE LEXEMAS-TOKENS (análisis léxico):\n");
  if (filas.length > 0) imprimirTabla(filas);
  else console.log("(la entrada no contiene tokens)");

  // ---------- TAREA 1: análisis léxico y sintáctico ----------
  const lexer = new MiniJSLexer(CharStreams.fromString(input));
  lexer.removeErrorListeners(); // los errores léxicos ya los junté en la tabla
  const tokenStream = new CommonTokenStream(lexer);
  const parser = new MiniJSParser(tokenStream);
  parser.removeErrorListeners();
  const erroresSintacticos = new RecolectorErrores("SINTÁCTICO");
  parser.addErrorListener(erroresSintacticos);

  const tree = parser.program(); // axioma de la gramática

  const errores = [...erroresLexicos, ...erroresSintacticos.errores];

  console.log("\n>> ANÁLISIS LÉXICO Y SINTÁCTICO:\n");
  if (errores.length > 0) {
    console.log("La entrada CONTIENE ERRORES:\n");
    for (const e of errores) {
      console.log(`  [${e.fase}] Línea ${e.line}, columna ${e.column + 1}: ${e.msg}`);
    }
    console.log("\nNo se ejecuta la interpretación por contener errores.");
    return;
  }

  console.log("La entrada es CORRECTA (no se encontraron errores).");

  // ---------- TAREA 3: árbol de análisis sintáctico concreto ----------
  console.log("\n>> ÁRBOL DE ANÁLISIS SINTÁCTICO CONCRETO:\n");
  console.log("Formato compacto:");
  console.log(tree.toStringTree(parser.ruleNames));
  console.log("\nFormato indentado:\n");
  console.log(arbolIndentado(tree, parser).replace(/\s*$/, ""));

  // ---------- TAREA 4 (parte 2): interpretación / ejecución ----------
  console.log("\n>> INTERPRETACIÓN (ejecución del programa):\n");
  const visitor = new CustomVisitor();
  try {
    visitor.visit(tree);

    if (visitor.salida.length > 0) {
      console.log("Salida del programa (console.log):");
      for (const v of visitor.salida) console.log("  " + v);
    } else {
      console.log("(el programa no produjo salidas con console.log)");
    }

    if (visitor.memoria.size > 0) {
      console.log("\nEstado final de las variables:");
      for (const [k, v] of visitor.memoria) console.log(`  ${k} = ${v}`);
    }
  } catch (err) {
    console.log(`Error de ejecución (semántico): ${err.message}`);
  }
}

// Lectura de una cadena por teclado (fallback si no hay input.txt)
function leerCadena() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question("Ingrese el código a analizar: ", (respuesta) => {
      rl.close();
      resolve(respuesta);
    });
  });
}

main();
