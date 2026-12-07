import { describe, expect, it } from "vitest";
import { equipoReducer, type Accion } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

describe("contrato del reducer de equipo", () => {
  it("acepta el reducer correcto", () => {
    expect(probarReducer(equipoReducer)).toBe(true);
  });

  it.each([
    [
      "añade IDs duplicados",
      (estado: number[], accion: Accion) =>
        accion.tipo === "añadir" ? [...estado, accion.id] : equipoReducer(estado, accion),
    ],
    [
      "admite un quinto integrante",
      (estado: number[], accion: Accion) =>
        accion.tipo === "añadir" && estado.length >= 4
          ? [...estado, accion.id]
          : equipoReducer(estado, accion),
    ],
    [
      "muta el array recibido",
      (estado: number[], accion: Accion) => {
        if (accion.tipo === "añadir") estado.push(accion.id);
        if (accion.tipo === "retirar") estado.splice(estado.indexOf(accion.id), 1);
        if (accion.tipo === "vaciar") estado.length = 0;
        return estado;
      },
    ],
    [
      "retira un ID incorrecto",
      (estado: number[], accion: Accion) =>
        accion.tipo === "retirar" ? estado : equipoReducer(estado, accion),
    ],
    [
      "no vacía el equipo",
      (estado: number[], accion: Accion) =>
        accion.tipo === "vaciar" ? estado : equipoReducer(estado, accion),
    ],
  ])("rechaza la implementación que %s", (_descripcion, reducer) => {
    expect(probarReducer(reducer)).toBe(false);
  });
});
