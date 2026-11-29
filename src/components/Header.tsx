import React from "react";
import type { UserRole } from "../types/aluno";

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  activeRole: UserRole;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  activeRole,
}) => {
  const navItems = [
    { id: "home", label: "Início" },
    { id: "vitrine", label: "Alunos" },
    { id: "unidades", label: "Unidades & Equipe" },
    { id: "contato", label: "Contato" },
    { id: "privacidade", label: "Privacidade (LGPD)" },
  ];

  return (
    <header>
      <div>
        <strong>HAZÁQ C.E/JP - Academia de Jiu-Jitsu</strong>
        <span>ATITUDE | VONTADE | DISCIPLINA</span>
      </div>

      <nav aria-label="Navegação principal">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={currentPage === item.id ? "page" : undefined}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div>
        <button type="button" onClick={() => onNavigate("aluno-responsavel")}>
          Área Aluno / Responsável
        </button>
        <button type="button" onClick={() => onNavigate("moderacao")}>
          Painel Prof. / ADM ({activeRole})
        </button>
      </div>
    </header>
  );
};
