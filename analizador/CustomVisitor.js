// ============================================================
//  CustomVisitor.js
//  Capa SEMÁNTICA / INTÉRPRETE del traductor.
//
//  Extiende el Visitor generado automáticamente por ANTLR
//  (generated/MiniJSVisitor.js) y le agrega la lógica para
//  EJECUTAR el programa: asignaciones, console.log, bucles
//  do-while y evaluación de expresiones aritméticas.
//
//  IMPORTANTE: nunca se programa sobre el visitor generado
//  (se regenera al cambiar la gramática). Por eso heredamos
//  de él en esta clase aparte.
// ============================================================

import MiniJSVisitor from "./generated/MiniJSVisitor.js";

export class CustomVisitor extends MiniJSVisitor {
  constructor() {
    super();
    // Memoria de variables: pares <identificador, valor>
    this.memoria = new Map();
    // Acá se va acumulando todo lo que el programa imprime con console.log
    this.salida = [];
  }

  // ---- program: ejecuta cada sentencia en orden ----
  visitProgram(ctx) {
    for (const sentencia of ctx.statement()) {
      this.visit(sentencia);
    }
    return null;
  }

  // ---- block: { sentencias } ----
  visitBlock(ctx) {
    for (const sentencia of ctx.statement()) {
      this.visit(sentencia);
    }
    return null;
  }

  // ---- AssignmentStatement: Identifier "=" Expression ";" ----
  visitAssignmentStatement(ctx) {
    const id = ctx.IDENTIFIER().getText();
    const valor = this.visit(ctx.expression());
    this.memoria.set(id, valor); // guardo/actualizo en memoria
    return valor;
  }

  // ---- ConsoleStatement: console.log( Expression ) ";" ----
  visitConsoleStatement(ctx) {
    const valor = this.visit(ctx.expression());
    this.salida.push(valor); // se imprime al final, respetando el orden
    return valor;
  }

  // ---- DoWhileStatement: do Block while ( Expression ) ";" ----
  // Igual que en JavaScript: ejecuta el bloque al menos una vez y
  // repite mientras la condición sea "verdadera" (en este lenguaje
  // aritmético, verdadero = distinto de 0).
  visitDoWhileStatement(ctx) {
    let iteraciones = 0;
    const LIMITE = 100000; // guarda de seguridad contra bucles infinitos
    do {
      this.visit(ctx.block());
      if (++iteraciones > LIMITE) {
        throw new Error(
          "El bucle do-while superó el máximo de iteraciones (posible bucle infinito)."
        );
      }
    } while (this.visit(ctx.expression()) !== 0);
    return null;
  }

  // ---- expression: term ( op term )* ----
  // La gramática NO codifica precedencia (es una lista plana de términos).
  // Por eso la precedencia se resuelve acá, en la etapa semántica, igual
  // que lo haría un intérprete de JavaScript: primero * y /, luego + y -.
  visitExpression(ctx) {
    const valores = ctx.term().map((t) => this.visit(t));
    const operadores = ctx.op().map((o) => o.getText());

    // 1ra pasada: multiplicación y división (mayor precedencia)
    let i = 0;
    while (i < operadores.length) {
      if (operadores[i] === "*" || operadores[i] === "/") {
        const res =
          operadores[i] === "*"
            ? valores[i] * valores[i + 1]
            : valores[i] / valores[i + 1];
        valores.splice(i, 2, res); // reemplazo los dos operandos por el resultado
        operadores.splice(i, 1);
      } else {
        i++;
      }
    }

    // 2da pasada: suma y resta (de izquierda a derecha)
    let acumulado = valores[0];
    for (let k = 0; k < operadores.length; k++) {
      acumulado =
        operadores[k] === "+"
          ? acumulado + valores[k + 1]
          : acumulado - valores[k + 1];
    }
    return acumulado;
  }

  // ---- term: Number ----
  visitTermNum(ctx) {
    return parseInt(ctx.NUMBER().getText(), 10);
  }

  // ---- term: Identifier ----
  visitTermId(ctx) {
    const id = ctx.IDENTIFIER().getText();
    if (!this.memoria.has(id)) {
      // Error semántico: variable usada sin haber sido asignada antes.
      throw new Error(`La variable '${id}' se usa sin haberle asignado un valor.`);
    }
    return this.memoria.get(id);
  }

  // ---- term: ( Expression ) ----
  visitTermParens(ctx) {
    return this.visit(ctx.expression());
  }
}
