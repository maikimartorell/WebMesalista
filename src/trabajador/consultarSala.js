//FUNCION UTILIZADA EN APItrabajador.js PARA QUE EL TRABAJADOR PUEDA CONSULTAR LAS MESAS DISPONIBLES EN LA SALA ACTUALMENTE
async function consultarSala(token) {
    // DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const API_URL = process.env.API_URL;
    // CONSULTAR EL ESTADO ACTUAL DE LA SALA
    const respuesta = await fetch(
        `${API_URL}/api/v1/panel/room`,
        {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }
    );
    // LEER LA RESPUESTA DE LA API
    const resultado = await respuesta.json();
    // COMPROBAR SI SE HA PRODUCIDO ALGÚN ERROR
    if (!respuesta.ok) {
        const error = new Error(
            resultado.error?.message || 'Error al consultar la sala'
        );
        error.status = respuesta.status;
        error.code = resultado.error?.code;
        throw error;
    }
    // DEVOLVER LOS DATOS DE LA SALA
    return resultado;
}

module.exports = consultarSala;