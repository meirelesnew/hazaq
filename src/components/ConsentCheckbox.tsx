import React from "react";

interface ConsentCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  isMinorGuardianFlow?: boolean;
}

export const ConsentCheckbox: React.FC<ConsentCheckboxProps> = ({
  checked,
  onChange,
  isMinorGuardianFlow = false,
}) => {
  return (
    <div className="lgpd-consent-box">
      <label className="lgpd-consent-label">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          required
        />
        <span>
          {isMinorGuardianFlow
            ? "Declaro ser responsável legal do(a) menor e autorizo o tratamento dos dados informados conforme a Política de Privacidade (LGPD), incluindo a escolha de nome/apelido ou avatar e a possibilidade de solicitar edição, ocultação ou remoção a qualquer momento. Dados sensíveis (saúde, medidas, contato, documentos) não são exibidos publicamente."
            : "Li e concordo com a Política de Privacidade (LGPD). Autorizo o uso das informações permitidas conforme a minha escolha e sei que dados sensíveis não são publicados sem autorização expressa, podendo solicitar edição, ocultação ou remoção a qualquer momento."}
        </span>
      </label>
    </div>
  );
};
