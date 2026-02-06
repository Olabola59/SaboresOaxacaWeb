class Lugar {
  constructor({
    id,
    nombre,
    descripcion,
    direccion,
    latitud,
    longitud,
    telefono,
    horario,
    tipoLugar,
    usuarioId,
    fechaRegistro,
    fotos,
    platillos
  }) {
    this.id = id;
    this.nombre = nombre;
    this.descripcion = descripcion;
    this.direccion = direccion;
    this.latitud = latitud;
    this.longitud = longitud;
    this.telefono = telefono;
    this.horario = horario;
    this.tipoLugar = tipoLugar;
    this.usuarioId = usuarioId;
    this.fechaRegistro = fechaRegistro;
    this.fotos = fotos; // Array de URLs
    this.platillos = platillos; // Array de Platillo
  }

  static fromJson(json) {
    return new Lugar({
      id: json.id,
      nombre: json.nombre,
      descripcion: json.descripcion,
      direccion: json.direccion,
      latitud: json.latitud ? parseFloat(json.latitud) : null,
      longitud: json.longitud ? parseFloat(json.longitud) : null,
      telefono: json.telefono,
      horario: json.horario,
      tipoLugar: json.tipoLugar,
      usuarioId: json.usuarioId,
      fechaRegistro: json.fechaRegistro ? new Date(json.fechaRegistro) : null,
      fotos: json.fotos ? json.fotos.map(f => f.url || f) : null,
      platillos: json.platillos // Puedes mapear a objetos Platillo si lo necesitas
    });
  }

  toJson() {
    const json = {
      nombre: this.nombre
    };

    if (this.id) json.id = this.id;
    if (this.descripcion) json.descripcion = this.descripcion;
    if (this.direccion) json.direccion = this.direccion;
    if (this.latitud) json.latitud = this.latitud;
    if (this.longitud) json.longitud = this.longitud;
    if (this.telefono) json.telefono = this.telefono;
    if (this.horario) json.horario = this.horario;
    if (this.usuarioId) json.usuarioId = this.usuarioId;
    if (this.tipoLugar) json.tipoLugar = this.tipoLugar;

    return json;
  }
}

export default Lugar;