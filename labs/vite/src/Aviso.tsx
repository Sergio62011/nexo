import type { ReactNode } from "react";

type AvisoProps = {
  tipo: "estado" | "error" | "informacion";
  children: ReactNode;
};

export function Aviso({ tipo, children }: AvisoProps) {
  return (
    <div className={`aviso aviso--${tipo}`} role={tipo === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}
