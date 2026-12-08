//LA FUNCION ES ASINCRONA PORQUE VA A COMUNICARSE CON OTRO SERVIDOR
//FUNCION cerrarSesion QUE UTILIZARÁ SERVIDOR.JS
async function cerrarSesion(token) {

    // DIRECCIÓN DE LA API DEL SERVIDOR MESALISTA
    const API_URL = process.env.API_URL;

    // ENVIAR PETICIÓN PARA CERRAR LA SESIÓN EN AZURE
    const respuesta = await fetch(
        //Direccion de la carpeta dentro del servidor
        `${API_URL}/api/v1/auth/logout`,
        {
            method: 'POST',
            headers: {
                //ENVIAMOS EL TOKEN PARA QUE EL SERVIDOR LO ELIMINE
                'Authorization': `Bearer ${token}`
            }
        }
    );

    // COMPROBAR SI EL CIERRE DE SESIÓN HA SIDO CORRECTO
    if (!respuesta.ok) {
        const error = new Error('Error al cerrar sesión en Azure');

        error.status = respuesta.status;
        throw error;
    }
}

module.exports = cerrarSesion;