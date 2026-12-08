const express = require('express');
const session = require('express-session');
const path = require('path');

//Importar los módulos de rutas
const APIcliente = require('./src/cliente/APIcliente');
const APItrabajador = require('./src/trabajador/APItrabajador');
const APIadmin = require('./src/admin/APIadmin');

const app = express();

//Detectar si estamos en producción
const PRODUCCION = process.env.NODE_ENV === 'production';

//Configuración del proxy de Azure (nginx)
app.set('trust proxy', 1);

//Configuración de EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'vistas'));
app.use(express.static(path.join(__dirname, 'css')));
app.use('/src', express.static('src'));
app.use('/imagenes', express.static('imagenes'));

//Permitir recibir datos de formularios
app.use(express.urlencoded({ extended: true }));

//Configuración de sesiones
const SESSION_SECRET = process.env.SESSION_SECRET || 
    (!PRODUCCION ? 'clave-de-desarrollo' : null);

if (!SESSION_SECRET) {
    throw new Error('Falta configurar SESSION_SECRET');
}

app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: PRODUCCION
    }
}));

//Conectar las rutas de cliente, trabajador y administrador
app.use(APIcliente);
app.use('/trabajador', APItrabajador);
app.use('/admin', APIadmin);

//Puerto de la aplicación
const PUERTO = process.env.PORT || 8092;

app.listen(PUERTO, () => {
    console.log(`Servidor iniciado en el puerto ${PUERTO}`);
});