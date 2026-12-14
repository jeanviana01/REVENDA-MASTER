export const brands = ['Chevrolet', 'Volkswagen', 'Fiat', 'Jeep', 'Hyundai', 'Toyota', 'Honda', 'Renault'];
export const transmissions = ['Manual', 'Automático'];

export function failure(status, message, fields) {
  return Object.assign(new Error(message), { status, fields });
}

export function validate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw failure(400, 'Envie um objeto JSON.');
  const errors = {};
  const clean = (value, key, limit, required = false) => {
    if (value == null) value = '';
    if (typeof value !== 'string') {
      errors[key] = 'Precisa ser um texto.';
      return '';
    }
    value = value.replace(/[\x00-\x08\x0b-\x1f\x7f]/g, '').trim();
    if (value.length > limit || (required && !value)) errors[key] = `Informe um texto de até ${limit} caracteres.`;
    return value;
  };
  const vehicle = {
    brand: clean(input.brand, 'brand', 40, true),
    model: clean(input.model, 'model', 80, true),
    version: clean(input.version, 'version', 60),
    year: typeof input.year === 'string' && /^\d{4}$/.test(input.year.trim()) ? Number(input.year) : input.year,
    year_label: clean(input.year_label, 'year_label', 20),
    color: clean(input.color, 'color', 30),
    transmission: input.transmission,
    description: clean(input.description, 'description', 300),
    available: input.available === undefined ? true : input.available,
    sections: []
  };
  if (!brands.includes(vehicle.brand)) errors.brand = 'Fabricante inválido.';
  if (!Number.isInteger(vehicle.year) || vehicle.year < 1980 || vehicle.year > 2100) errors.year = 'Informe um ano entre 1980 e 2100.';
  if (!transmissions.includes(vehicle.transmission)) errors.transmission = 'Escolha Manual ou Automático.';
  if (typeof vehicle.available !== 'boolean') errors.available = 'Informe a disponibilidade.';
  const sections = input.sections ?? [];
  if (!Array.isArray(sections) || sections.length > 10) {
    errors.sections = 'Use no máximo 10 blocos de detalhes.';
  } else {
    for (const section of sections) {
      if (!section || !Array.isArray(section.items ?? []) || (section.items ?? []).length > 20) {
        errors.sections = 'Cada bloco deve ter um título e até 20 itens.';
        break;
      }
      vehicle.sections.push({
        title: clean(section.title, 'sections', 60, true),
        items: (section.items ?? []).map(item => clean(item, 'sections', 200)).filter(Boolean)
      });
    }
  }
  if (Object.keys(errors).length) throw failure(400, 'Confira os dados do veículo.', errors);
  return vehicle;
}
