// Validador de cartão de crédito + detecção de bandeira
function cleanNumber(number) {
  return String(number).replace(/\D+/g, '');
}

function luhnCheck(number) {
  const num = cleanNumber(number);
  if (!num) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let digit = parseInt(num.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function detectBrand(number) {
  const num = cleanNumber(number);
  if (!num) return null;
  // Elo: vários prefixos conhecidos (não exaustivo) — verificar antes de Visa
  const eloPrefixes = [
    '4011', '4312', '4389', '4514', '4576', '5041', '5066', '5067', '5090', '627780', '636297'
  ];
  for (const p of eloPrefixes) {
    if (num.startsWith(p)) return 'Elo';
  }

  // American Express: 34 ou 37
  if (/^3[47]/.test(num)) return 'American Express';

  // Diners Club: 300-305, 36, 38-39
  if (/^30[0-5]/.test(num) || /^36/.test(num) || /^3[8-9]/.test(num)) return 'Diners Club';

  // JCB: 3528–3589
  const firstFour = num.length >= 4 ? parseInt(num.slice(0, 4), 10) : NaN;
  if (firstFour >= 3528 && firstFour <= 3589) return 'JCB';

  // EnRoute: 2014 or 2149
  if (/^2014/.test(num) || /^2149/.test(num)) return 'EnRoute';

  // Visa: começa com 4
  if (/^4/.test(num)) return 'Visa';

  // MasterCard: 51-55 ou 2221-2720
  const firstTwo = num.length >= 2 ? parseInt(num.slice(0, 2), 10) : NaN;
  if ((firstTwo >= 51 && firstTwo <= 55) || (firstFour >= 2221 && firstFour <= 2720)) return 'MasterCard';

  // Discover: 6011, 65, ou 644-649
  if (/^6011/.test(num) || /^65/.test(num) || /^64[4-9]/.test(num)) return 'Discover';

  // Hipercard: geralmente começa com 6062
  if (/^6062/.test(num)) return 'Hipercard';

  // Aura: prefixo específico (não exaustivo) — alguns cartões Aura começam com 5078
  if (/^5078/.test(num)) return 'Aura';

  return null;
}

function validarCartao(numero) {
  const cleaned = cleanNumber(numero);
  const bandeira = detectBrand(cleaned);
  const valido = cleaned.length >= 12 && cleaned.length <= 19 && luhnCheck(cleaned);
  return {
    numero: cleaned,
    valid: valido,
    bandeira: bandeira,
  };
}

// Exports
module.exports = {
  validarCartao,
  detectBrand,
  luhnCheck,
};

// Executa exemplo se chamado diretamente
if (require.main === module) {
  const exemplos = [
    '4111 1111 1111 1111', // Visa
    '5555 5555 5555 4444', // MasterCard
    '378282246310005', // Amex
    '6011 1111 1111 1117', // Discover
    '6062 8256 2425 4001', // Hipercard (exemplo)
    '5041751234567898', // possivel Elo prefix
  ];

  for (const ex of exemplos) {
    console.log(ex, '→', validarCartao(ex));
  }
}
