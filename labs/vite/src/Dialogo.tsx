import { useEffect, useId, useRef, type ReactNode } from "react";

type DialogoProps = {
  abierto: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
};

export function Dialogo({ abierto, titulo, onCerrar, children }: DialogoProps) {
  const referencia = useRef<HTMLDialogElement>(null);
  const tituloId = useId();

  useEffect(() => {
    const dialogo = referencia.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  return (
    <dialog
      ref={referencia}
      className="dialogo"
      aria-labelledby={tituloId}
      onClose={onCerrar}
      onClick={(evento) => {
        if (evento.target === referencia.current) onCerrar();
      }}
    >
      <div className="dialogo__contenido">
        <h2 id={tituloId}>{titulo}</h2>
        {children}
        <button className="boton-primario" type="button" onClick={onCerrar}>
          Cerrar
        </button>
      </div>
    </dialog>
  );
}
