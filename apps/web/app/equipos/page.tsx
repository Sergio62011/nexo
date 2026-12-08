import { RestEquipos } from "../../components/RestEquipos";

// Equipos y asignaciones guardados en la API. Requiere sesión: conviértelo en un
// componente cliente (o usa uno dentro) que lea el token con useSesion().
export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <RestEquipos />
    </main>
  );
}
