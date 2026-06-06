grammar MiniJS;

/* ============================================================
   GRAMÁTICA: subconjunto reducido de JavaScript
   Tema: 39568_17
   ------------------------------------------------------------
   Program            ::= { Statement }
   Statement          ::= DoWhileStatement | AssignmentStatement | ConsoleStatement
   DoWhileStatement   ::= "do" Block "while" "(" Expression ")" ";"
   AssignmentStatement::= Identifier "=" Expression ";"
   ConsoleStatement   ::= "console" "." "log" "(" Expression ")" ";"
   Block              ::= "{" { Statement } "}"
   Expression         ::= Term { ("+" | "-" | "*" | "/") Term }
   Term               ::= Identifier | Number | "(" Expression ")"
   Identifier         ::= letter { letter | digit | "_" }
   Number             ::= digit { digit }
   ============================================================ */

/* ----------------- REGLAS SINTÁCTICAS (PARSER) ----------------- */

program : statement* EOF ;

statement
    : doWhileStatement
    | assignmentStatement
    | consoleStatement
    ;

doWhileStatement : DO block WHILE LPAREN expression RPAREN SEMI ;

assignmentStatement : IDENTIFIER ASSIGN expression SEMI ;

consoleStatement : CONSOLE DOT LOG LPAREN expression RPAREN SEMI ;

block : LBRACE statement* RBRACE ;

expression : term ( op term )* ;

op : ADD | SUB | MUL | DIV ;

term
    : IDENTIFIER                 # termId
    | NUMBER                     # termNum
    | LPAREN expression RPAREN   # termParens
    ;

/* ----------------- REGLAS LÉXICAS (LEXER) ----------------- */

// Palabras reservadas: DEBEN ir antes de IDENTIFIER para tener prioridad
DO       : 'do' ;
WHILE    : 'while' ;
CONSOLE  : 'console' ;
LOG      : 'log' ;

// Operadores y símbolos
ASSIGN   : '=' ;
ADD      : '+' ;
SUB      : '-' ;
MUL      : '*' ;
DIV      : '/' ;
LPAREN   : '(' ;
RPAREN   : ')' ;
LBRACE   : '{' ;
RBRACE   : '}' ;
SEMI     : ';' ;
DOT      : '.' ;

// Identificadores y números
IDENTIFIER : [a-zA-Z] [a-zA-Z0-9_]* ;   // letter { letter | digit | _ }
NUMBER     : [0-9]+ ;                    // digit { digit }

// Espacios en blanco, tabs y saltos de línea: se ignoran
WS       : [ \t\r\n]+ -> skip ;
