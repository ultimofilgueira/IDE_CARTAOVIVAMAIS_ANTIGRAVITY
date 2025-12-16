
export const formatCPF = (value: string): string => {
  const onlyNums = value.replace(/\D/g, "");
  return onlyNums
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
};

export const cleanCPF = (value: string): string => {
  return value.replace(/\D/g, "");
};

export const validateCPF = (cpf: string): boolean => {
  const clean = cleanCPF(cpf);

  if (clean.length !== 11) return false;

  // Elimina CPFs com todos os dígitos iguais (ex: 111.111.111-11)
  if (/^(\d)\1+$/.test(clean)) return false;

  // Validação do primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(clean.charAt(i)) * (10 - i);
  }
  let rest = 11 - (sum % 11);
  let digit1 = rest === 10 || rest === 11 ? 0 : rest;

  if (digit1 !== parseInt(clean.charAt(9))) return false;

  // Validação do segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(clean.charAt(i)) * (11 - i);
  }
  rest = 11 - (sum % 11);
  let digit2 = rest === 10 || rest === 11 ? 0 : rest;

  if (digit2 !== parseInt(clean.charAt(10))) return false;

  return true;
};
