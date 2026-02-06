class TipoLugar {
  constructor({ id, nombre, lugares }) {
    this.id = id;
    this.nombre = nombre;
    this.lugares = lugares; // Array de Lugar
  }

  static fromJson(json) {
    return new TipoLugar({
      id: json.id,
      nombre: json.nombre,
      lugares: json.lugares || null
      // Si quieres mapear a objetos Lugar:
      // lugares: json.lugares ? json.lugares.map(l => Lugar.fromJson(l)) : null
    });
  }

  toJson() {
    const json = {
      nombre: this.nombre
    };

    if (this.id) json.id = this.id;

    return json;
  }
}

export default TipoLugar;