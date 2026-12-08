import { computed, signal } from "@preact/signals-core";
import { useSignals } from "@preact/signals-react/runtime";
import { useMemo, useRef, useState } from "react";
import { crearPresupuesto } from "./presupuesto";

const opciones = [
  { nombre: "Bruma", coste: 25, potencia: 54 },
  { nombre: "Órbita", coste: 30, potencia: 71 },
  { nombre: "Raíz", coste: 40, potencia: 86 },
];

function PanelSignals() {
  useSignals();
  const renders = useRef(0);
  renders.current += 1;
  const presupuesto = useMemo(() => crearPresupuesto(100), []);
  const potencias = useMemo(() => signal<number[]>([]), []);
  const potenciaTotal = useMemo(
    () => computed(() => potencias.value.reduce((total, valor) => total + valor, 0)),
    [potencias],
  );

  function añadir(coste: number, potencia: number) {
    presupuesto.añadir(coste);
    potencias.value = [...potencias.value, potencia];
  }

  function retirar(indice: number) {
    presupuesto.retirar(indice);
    potencias.value = potencias.value.filter((_, posicion) => posicion !== indice);
  }

  return (
    <section className="panel panel-signals" aria-labelledby="signals-titulo">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Estado derivado</p>
          <h2 id="signals-titulo">Signals</h2>
        </div>
        <span className="render-count">Renders: {renders.current}</span>
      </div>
      <p className="balance">
        {presupuesto.disponible.value} <span>créditos disponibles</span>
      </p>
      <p>
        Potencia del escuadrón: <strong>{potenciaTotal.value}</strong>
      </p>
      <div className="button-row">
        {opciones.map((heroe) => (
          <button
            key={heroe.nombre}
            type="button"
            onClick={() => añadir(heroe.coste, heroe.potencia)}
          >
            Reclutar {heroe.nombre} · {heroe.coste}
          </button>
        ))}
      </div>
      <ul className="roster">
        {presupuesto.costes.value.map((coste, indice) => (
          <li key={`${indice}-${coste}`}>
            Héroe {indice + 1} · {coste} créditos
            <button
              type="button"
              onClick={() => retirar(indice)}
              aria-label={`Retirar héroe ${indice + 1}`}
            >
              Retirar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PanelReact() {
  const [integrantes, setIntegrantes] = useState<
    { nombre: string; coste: number; potencia: number }[]
  >([]);
  const renders = useRef(0);
  renders.current += 1;
  const disponible = 100 - integrantes.reduce((total, heroe) => total + heroe.coste, 0);
  const potencia = integrantes.reduce((total, heroe) => total + heroe.potencia, 0);

  return (
    <section className="panel panel-react" aria-labelledby="react-titulo">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Estado y cálculo en render</p>
          <h2 id="react-titulo">React useState</h2>
        </div>
        <span className="render-count">Renders: {renders.current}</span>
      </div>
      <p className="balance">
        {disponible} <span>créditos disponibles</span>
      </p>
      <p>
        Potencia del escuadrón: <strong>{potencia}</strong>
      </p>
      <div className="button-row">
        {opciones.map((heroe) => (
          <button
            key={heroe.nombre}
            type="button"
            onClick={() => setIntegrantes((actuales) => [...actuales, heroe])}
          >
            Reclutar {heroe.nombre} · {heroe.coste}
          </button>
        ))}
      </div>
      <ul className="roster">
        {integrantes.map((heroe, indice) => (
          <li key={`${indice}-${heroe.nombre}`}>
            {heroe.nombre} · {heroe.coste} créditos
            <button
              type="button"
              onClick={() =>
                setIntegrantes((actuales) => actuales.filter((_, posicion) => posicion !== indice))
              }
            >
              Retirar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function App() {
  return (
    <main className="shell">
      <header className="hero">
        <p className="eyebrow">NEXO · LABORATORIO 23</p>
        <h1>Dos formas de reactividad.</h1>
        <p>El saldo y la potencia salen de los integrantes; no guardamos cálculos duplicados.</p>
      </header>

      <div className="comparison">
        <PanelSignals />
        <PanelReact />
      </div>

      <aside className="explanation">
        <h2>Qué comparar</h2>
        <p>
          En Signals, <code>disponible</code> y <code>potenciaTotal</code> son valores{" "}
          <code>computed</code>: dependen de señales y notifican a los componentes que las leen. En
          React, <code>useState</code>
          actualiza la lista y los totales se calculan durante el render, sin sincronizarlos con un
          efecto.
        </p>
        <p>
          Los contadores muestran renders del panel tras tus acciones. Signals resulta útil para
          valores derivados compartidos y granulares; Context + reducer encaja bien con transiciones
          explícitas y reglas de estado del equipo en NEXO.
        </p>
      </aside>
    </main>
  );
}
