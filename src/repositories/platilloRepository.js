const BASE_URL = "http://localhost:8080/api/platillos"; 

const getHeaders = () => {
  const token = localStorage.getItem("auth_token"); // Igual que SharedPreferences en Dart
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};


export const getAllPlatillos = async () => {
  try {
    const response = await fetch(BASE_URL, { headers: getHeaders() });
    if (!response.ok) throw new Error("Error al obtener los platillos");
    return await response.json();
  } catch (error) {
    console.error("Error en getAllPlatillos:", error);
    return [];
  }
};


export const getPlatilloById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/${id}`, { headers: getHeaders() });
    if (!response.ok) throw new Error("Error al obtener el platillo");
    return await response.json();
  } catch (error) {
    console.error("Error en getPlatilloById:", error);
    return null;
  }
};


export const createPlatillo = async (platillo) => {
  try {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(platillo),
    });
    if (!response.ok) throw new Error("Error al crear el platillo");
    return await response.json();
  } catch (error) {
    console.error("Error en createPlatillo:", error);
    return null;
  }
};


export const updatePlatillo = async (id, platillo) => {
  try {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(platillo),
    });
    if (!response.ok) throw new Error("Error al actualizar el platillo");
    return await response.json();
  } catch (error) {
    console.error("Error en updatePlatillo:", error);
    return null;
  }
};


export const deletePlatillo = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Error al eliminar el platillo");
    return true;
  } catch (error) {
    console.error("Error en deletePlatillo:", error);
    return false;
  }
};
