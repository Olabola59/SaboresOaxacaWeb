import Lugar from './Lugar.js';

class Platillo {
  constructor({ 
    id, 
    nombre, 
    descripcion, 
    precio, 
    categoria, 
    imagenUrl, 
    lugarId,
    lugar // Objeto Lugar completo
  }) {
    this.id = id;
    this.nombre = nombre;
    this.descripcion = descripcion;
    this.precio = precio;
    this.categoria = categoria;
    this.imagenUrl = imagenUrl;
    this.lugarId = lugarId;
    this.lugar = lugar; // Relación con Lugar
  }

  static fromJson(json) {
    return new Platillo({
      id: json.id,
      nombre: json.nombre,
      descripcion: json.descripcion,
      precio: json.precio,
      categoria: json.categoria,
      imagenUrl: json.imagenUrl,
      lugarId: json.lugarId,
      lugar: json.lugar ? Lugar.fromJson(json.lugar) : null
    });
  }

  toJson() {
    return {
      id: this.id,
      nombre: this.nombre,
      descripcion: this.descripcion,
      precio: this.precio,
      categoria: this.categoria,
      imagenUrl: this.imagenUrl,
      lugarId: this.lugarId,
    };
  }
}

export default Platillo;