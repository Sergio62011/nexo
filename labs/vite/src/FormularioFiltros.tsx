import { useEffect, useState, type FormEvent } from "react";

export type ValoresFiltros = { nombre: string; rol: string };

type FormularioFiltrosProps = ValoresFiltros & {
  roles: string[];
  onAplicar: (valores: ValoresFiltros) => void;
};

export function FormularioFiltros({ nombre, rol, roles, onAplicar }: FormularioFiltrosProps) {
  const [nombreEditado, setNombreEditado] = useState(nombre);
  const [rolEditado, setRolEditado] = useState(rol);
  const [error, setError] = useState("");

  useEffect(() => {
    setNombreEditado(nombre);
    setRolEditado(rol);
  }, [nombre, rol]);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const valorNombre = datos.get("nombre");
    const valorRol = datos.get("rol");
    if (typeof valorNombre !== "string" || typeof valorRol !== "string") {
      setError("Los filtros deben ser texto.");
      return;
    }
    if (valorNombre.length > 80 || valorRol.length > 60 || (valorRol !== "" && !roles.includes(valorRol))) {
      setError("Revisa el nombre o el rol seleccionado.");
      return;
    }
    setError("");
    onAplicar({ nombre: valorNombre, rol: valorRol });
  }

  return <form className="formulario-filtros" onSubmit={enviar}>
    <div className="campo">
      <label htmlFor="buscar-heroe">Nombre</label>
      <input id="buscar-heroe" name="nombre" type="search" maxLength={80} value={nombreEditado} onChange={evento => setNombreEditado(evento.currentTarget.value)} placeholder="Ej. Bruma" />
    </div>
    <div className="campo">
      <label htmlFor="filtrar-rol">Rol</label>
      <select id="filtrar-rol" name="rol" value={rolEditado} onChange={evento => setRolEditado(evento.currentTarget.value)}>
        <option value="">Todos los roles</option>
        {roles.map(opcion => <option key={opcion} value={opcion}>{opcion}</option>)}
      </select>
    </div>
    <button type="submit">Aplicar filtros</button>
    {error && <p className="texto-error" role="alert">{error}</p>}
  </form>;
}
